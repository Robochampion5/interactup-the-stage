import gsap from 'gsap';
import { scoreTalk } from './logic.js';
import { meetNext } from './networking/match.js';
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
  let topicIdx = -1;
  let run = null; // { mode, t0, stream, ctx, analyser, rec, finalText, interim, tick }

  const nextTopic = () => {
    topicIdx = (topicIdx + 1 + Math.floor(Math.random() * (topics.length - 1))) % topics.length;
    el.topic.textContent = topics[topicIdx].text;
  };
  nextTopic(); // a random topic on every visit
  el.newTopic.addEventListener('click', nextTopic);
  el.start.addEventListener('click', () => begin('mic'));
  el.type.addEventListener('click', () => begin('typed'));
  el.stop.addEventListener('click', () => finish());

  async function begin(mode) {
    if (run) return;
    el.result.hidden = true;
    el.status.textContent = '';
    delete el.status.dataset.state;
    run = { mode, finalText: '', interim: '' };
    if (mode === 'mic') {
      try {
        run.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        el.status.textContent = err?.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Type your answer instead, or allow the mic in your browser\'s site settings and press Go again. The clock still runs.'
          : 'No microphone found, so type your answer instead. The clock still runs.';
        el.status.dataset.state = 'denied';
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
    const dpr = Math.min(devicePixelRatio, 2);
    const w = (c.width = c.clientWidth * dpr), h = (c.height = c.clientHeight * dpr);
    let sum = 0;
    g.lineWidth = 2 * dpr;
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
    render(scoreTalk({ text, seconds, topic: topics[topicIdx], fillers, typed: finished.mode === 'typed' }), finished.mode === 'typed', text);
  }

  function showTypedScore(seconds, spokenPace) {
    el.result.hidden = false;
    el.result.innerHTML = '<button type="button" class="btn btn--ghost" id="score-typed">Score what I typed</button>';
    $('score-typed').addEventListener('click', () => render(scoreTalk({ text: el.typed.value, seconds, topic: topics[topicIdx], fillers, typed: !spokenPace }), !spokenPace, el.typed.value));
    el.typed.focus();
  }

  function render(r, typed, text) {
    el.status.textContent = '';
    el.result.hidden = false;
    const fillerList = Object.entries(r.fillerWords).map(([w, n]) => `"${esc(w)}" ×${n}`).join(', ');
    el.result.innerHTML = `
      <h3 class="label">Your up-skilling diagnostic</h3>
      <p class="fine">These scores are estimates: a browser's guess from a short transcript, not a judge's verdict.</p>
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
      ${meetPanel(site, r)}
      <p class="panel__actions"><button type="button" class="btn" data-share>Share your result</button><a class="btn btn--ghost" href="${esc(site.links.whatsappShareGroup)}" target="_blank" rel="noopener">Share on WhatsApp</a><button type="button" class="textlink" data-again>Try again</button></p>`;
    el.result.querySelector('[data-share]').addEventListener('click', () => downloadCard(r, typed, topics[topicIdx].text));
    el.result.querySelector('[data-again]').addEventListener('click', () => { el.result.hidden = true; el.newTopic.click(); el.start.focus(); });
  }
}

/** Draws the scorecard on a 1200x630 canvas in the site's colours and downloads it as a PNG. */
export async function downloadCard(r, typed, topic) {
  await document.fonts.ready;
  const c = document.createElement('canvas');
  c.width = 1200; c.height = 630;
  const g = c.getContext('2d');
  g.fillStyle = '#0F0C0A'; g.fillRect(0, 0, 1200, 630);
  const spot = g.createRadialGradient(980, 120, 10, 980, 120, 520);
  spot.addColorStop(0, 'rgba(255,178,63,0.28)'); spot.addColorStop(1, 'rgba(255,178,63,0)');
  g.fillStyle = spot; g.fillRect(0, 0, 1200, 630);
  g.fillStyle = '#FFB23F'; g.font = '400 44px Limelight, serif'; g.fillText('InteractUp', 64, 100);
  g.fillStyle = '#A89C8F'; g.font = '500 22px "DM Mono", monospace'; g.fillText('30-SECOND SPEAKER BOOTH', 64, 150);
  g.fillStyle = '#F4ECE1'; g.font = '700 40px "Big Shoulders Display Variable", sans-serif';
  wrap(g, topic, 64, 210, 1072, 46, 2);
  const cells = [['Fluency', `${r.fluency}/100`], ['Topic relevance', `${r.relevance}/100`], ['Pace', typed ? 'typed' : `${r.wpm} wpm`], ['Filler words', String(r.fillers)]];
  cells.forEach(([k, v], i) => {
    const x = 64 + i * 272;
    g.strokeStyle = '#3B322B'; g.lineWidth = 2; g.strokeRect(x, 330, 248, 170);
    g.fillStyle = '#A89C8F'; g.font = '500 22px "Hanken Grotesk Variable", sans-serif'; g.fillText(k, x + 24, 372);
    g.fillStyle = '#FFB23F'; g.font = '800 64px "Big Shoulders Display Variable", sans-serif'; g.fillText(v, x + 24, 460, 200); // squeeze long values such as "254 wpm" into the box
  });
  g.fillStyle = '#A89C8F'; g.font = '400 22px "Hanken Grotesk Variable", sans-serif';
  g.fillText('Scores are estimates from a browser transcript. Try it at interactup.in', 64, 570);
  const a = document.createElement('a');
  a.download = 'interactup-booth-result.png';
  a.href = c.toDataURL('image/png');
  a.click();
}

function wrap(g, text, x, y, max, lh, lines) {
  const out = [];
  let line = '';
  for (const w of text.split(' ')) {
    if (g.measureText(`${line} ${w}`).width > max && line) { out.push(line); line = w; } else line = line ? `${line} ${w}` : w;
  }
  out.push(line);
  out.slice(0, lines).forEach((l, i) => g.fillText(i === lines - 1 && out.length > lines ? `${l}…` : l, x, y + i * lh));
}

/** "Now meet someone": the circle and the kind of person that fit this round's weakest score. */
function meetPanel(site, r) {
  const n = site.network, m = n.meet, next = meetNext(m, r);
  const circle = site.programme.items.find((i) => i.id === next.circle), bg = n.backgrounds.find((b) => b.id === next.bg);
  const person = n.profiles.find((p) => p.bg === next.bg);
  return `<div class="meet"><h3 class="label">${esc(m.title)}</h3><p>${esc(next.why)}</p>
    <ul class="meet__steps"><li><span class="label">${esc(m.circle)}</span><a class="textlink" href="#init-${circle.id}">${esc(circle.name)}</a></li>
    <li><span class="label">${esc(m.partner)}</span><span>${esc(bg.label)}</span> <button type="button" class="textlink" data-intro="${person.id}" data-interest="${esc(circle.name)}">${esc(m.intro)}</button></li></ul></div>`;
}
