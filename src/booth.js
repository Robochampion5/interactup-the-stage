import gsap from 'gsap';
import { scoreTalk } from './logic.js';
import { esc } from './render.js';
import { set } from './state.js';

const $ = (id) => document.getElementById(id);

/** The 30-second speaker booth: mic + Web Speech when available, typed fallback otherwise. */
export function initBooth(site) {
  const { topics, fillers, seconds: LIMIT } = site.booth;
  const el = {
    topic: $('topic'), newTopic: $('new-topic'), start: $('booth-start'), stop: $('booth-stop'), type: $('booth-type'),
    live: document.querySelector('.booth__live'), typedBox: document.querySelector('.booth__typed'), typed: $('typed'),
    timer: $('timer'), wave: $('wave'), transcript: $('transcript'), status: $('booth-status'), result: $('booth-result'),
  };
  if (!el.start) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let topicIdx = 0;
  let run = null; // { mode, t0, stream, ctx, analyser, rec, finalText, interim, tick }

  el.newTopic.addEventListener('click', () => {
    topicIdx = (topicIdx + 1 + Math.floor(Math.random() * (topics.length - 1))) % topics.length;
    el.topic.textContent = topics[topicIdx].text;
  });
  el.start.addEventListener('click', () => begin('mic'));
  el.type.addEventListener('click', () => begin('typed'));
  el.stop.addEventListener('click', () => finish());

  async function begin(mode) {
    if (run) return;
    el.result.hidden = true;
    el.status.textContent = '';
    run = { mode, finalText: '', interim: '' };
    if (mode === 'mic') {
      try {
        run.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        el.status.textContent = 'No microphone available, so type your answer instead. The clock still runs.';
        run.mode = mode = 'typed';
      }
    }
    if (mode === 'mic') {
      run.ctx = new AudioContext();
      run.analyser = run.ctx.createAnalyser();
      run.analyser.fftSize = 1024;
      run.ctx.createMediaStreamSource(run.stream).connect(run.analyser);
      run.buf = new Uint8Array(run.analyser.fftSize);
      if (SR) startRecognition();
      else el.status.textContent = "Your browser can't transcribe speech. Speak anyway, then type roughly what you said to get a score.";
    }
    el.live.hidden = false;
    el.typedBox.hidden = mode !== 'typed';
    el.wave.hidden = mode !== 'mic';
    el.transcript.hidden = mode !== 'mic' || !SR;
    el.transcript.textContent = '';
    if (mode === 'typed') { el.typed.value = ''; el.typed.focus(); }
    el.start.hidden = true; el.type.hidden = true; el.stop.hidden = false; el.newTopic.disabled = true;
    run.t0 = performance.now();
    run.tick = () => frame();
    gsap.ticker.add(run.tick);
  }

  function startRecognition() {
    const rec = new SR();
    rec.lang = 'en-IN';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) run.finalText += r[0].transcript + ' ';
        else interim += r[0].transcript;
      }
      run.interim = interim;
      el.transcript.textContent = run.finalText + interim;
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') el.status.textContent = 'Speech recognition is blocked here. Type what you said when the clock stops.';
    };
    // Chrome ends recognition after a pause; restart while the clock runs.
    rec.onend = () => { if (run && run.rec === rec && !run.done) try { rec.start(); } catch { /* already started */ } };
    run.rec = rec;
    try { rec.start(); } catch { /* ignore double start */ }
  }

  function frame() {
    const elapsed = (performance.now() - run.t0) / 1000;
    el.timer.textContent = String(Math.max(0, Math.ceil(LIMIT - elapsed)));
    if (run.analyser) drawWave();
    if (elapsed >= LIMIT) finish();
  }

  function drawWave() {
    const { analyser, buf } = run;
    analyser.getByteTimeDomainData(buf);
    const c = el.wave, g = c.getContext('2d');
    const w = (c.width = c.clientWidth * devicePixelRatio), h = (c.height = c.clientHeight * devicePixelRatio);
    let sum = 0;
    g.lineWidth = 2 * devicePixelRatio;
    g.strokeStyle = '#ffb23f';
    g.beginPath();
    for (let i = 0; i < buf.length; i += 4) {
      const v = (buf[i] - 128) / 128;
      sum += v * v;
      const x = (i / buf.length) * w, y = h / 2 + v * h * 0.9;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
    const rms = Math.sqrt(sum / (buf.length / 4));
    set('level', Math.min(1, rms * 4));
  }

  function finish() {
    if (!run || run.done) return;
    run.done = true;
    gsap.ticker.remove(run.tick);
    const seconds = Math.min(LIMIT, (performance.now() - run.t0) / 1000);
    run.rec?.stop();
    run.stream?.getTracks().forEach((t) => t.stop());
    run.ctx?.close();
    set('level', 0);
    const spoken = (run.finalText + run.interim).trim();
    const finished = run;
    run = null;
    el.stop.hidden = true; el.start.hidden = false; el.type.hidden = false; el.newTopic.disabled = false;
    el.start.textContent = 'Go again';

    if (finished.mode === 'mic' && !spoken) {
      // No transcript (unsupported browser or silence): let them type it so the round still counts.
      el.typedBox.hidden = false;
      el.status.textContent = SR ? 'We could not hear any words. Type what you said, then score it.' : 'Type roughly what you said, then score it.';
      showTypedScore(seconds, true);
      return;
    }
    const text = finished.mode === 'typed' ? el.typed.value : spoken;
    render(scoreTalk({ text, seconds, topic: topics[topicIdx], fillers }), finished.mode === 'typed', text);
  }

  function showTypedScore(seconds, spokenPace) {
    el.result.hidden = false;
    el.result.innerHTML = '<button type="button" class="btn btn--ghost" id="score-typed">Score what I typed</button>';
    $('score-typed').addEventListener('click', () => render(scoreTalk({ text: el.typed.value, seconds, topic: topics[topicIdx], fillers }), !spokenPace, el.typed.value));
    el.typed.focus();
  }

  function render(r, typed, text) {
    el.status.textContent = '';
    el.result.hidden = false;
    const fillerList = Object.entries(r.fillerWords).map(([w, n]) => `"${esc(w)}" ×${n}`).join(', ');
    el.result.innerHTML = `
      <h3 class="label">Your up-skilling diagnostic</h3>
      <dl class="score">
        <div><dt>Fluency score</dt><dd>${r.fluency}<small>/100</small></dd></div>
        <div><dt>Topic relevance</dt><dd>${r.relevance}<small>/100</small></dd></div>
        <div><dt>Pace (WPM)</dt><dd>${typed ? '–' : r.wpm}</dd></div>
        <div><dt>Filler words</dt><dd>${r.fillers}</dd></div>
      </dl>
      ${fillerList ? `<p class="fine">Heard: ${fillerList}</p>` : ''}
      ${typed ? '<p class="fine">Pace is not measured when you type.</p>' : ''}
      ${text?.trim() ? `<details class="score__said"><summary>Captured speech</summary><p>${esc(text.trim())}</p></details>` : ''}
      <ul class="ticks score__tips">${r.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <p class="panel__actions"><a class="btn" href="${esc(site.links.whatsappShareGroup)}" target="_blank" rel="noopener">Share on WhatsApp</a><button type="button" class="btn btn--ghost" data-again>Try again</button></p>`;
    el.result.querySelector('[data-again]').addEventListener('click', () => { el.result.hidden = true; el.newTopic.click(); el.start.focus(); });
  }
}
