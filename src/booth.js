import gsap from 'gsap';
import { scoreTalk } from './logic.js';
import { meetNext } from './networking/match.js';
import { esc } from './render.js';
import { isStill, note, set } from './state.js';

const $ = (id) => document.getElementById(id);

/** The 30-second speaker booth: mic + Web Speech when available, typed fallback otherwise. */
export function initBooth(site) {
  firstScreenOnPhones();
  const { topics, fillers, seconds: LIMIT } = site.booth;
  const el = {
    topic: $('topic'), newTopic: $('new-topic'), start: $('booth-start'), stop: $('booth-stop'), type: $('booth-type'),
    live: document.querySelector('.booth__live'), typedBox: document.querySelector('.booth__typed'), typed: $('typed'),
    rec: document.querySelector('.booth__rec'), left: document.querySelector('.booth__ring-left'), timer: $('timer'), wave: $('wave'), transcript: $('transcript'), status: $('booth-status'), result: $('booth-result'),
  };
  if (!el.start) return;
  const goLabel = el.start.querySelector('span');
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
    if (run && !(run.pending && mode === 'typed')) return; // typing is the way out of a pending prompt
    el.result.hidden = true;
    note(el.status, '');
    pending(false);
    if (mode === 'mic' && !SR) { mode = 'typed'; note(el.status, "Voice input isn't supported in this browser, so type your answer instead.", 'empty'); } // no speech API (iOS Safari, Firefox): typing is the default
    const mine = (run = { mode, finalText: '', interim: '' });
    if (mode === 'mic') {
      let stream, error;
      pending(true);
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        error = err;
      }
      if (run !== mine) return stream?.getTracks().forEach((t) => t.stop()); // the visitor typed instead
      pending(false);
      run.stream = stream;
      if (error) {
        note(el.status, error.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Type your answer instead, or allow the mic in your browser\'s site settings and press Go again. The clock still runs.'
          : error.name === 'NotFoundError' ? 'No microphone found, so type your answer instead. The clock still runs.'
          : 'The microphone could not be opened, so type your answer instead. The clock still runs.', 'denied');
        run.mode = mode = 'typed';
      }
    }
    if (mode === 'mic') {
      run.ctx = new AudioContext();
      run.analyser = run.ctx.createAnalyser();
      run.analyser.fftSize = 1024;
      run.ctx.createMediaStreamSource(run.stream).connect(run.analyser);
      run.buf = new Uint8Array(run.analyser.fftSize);
      startRecognition();
    }
    el.live.hidden = false;
    el.typedBox.hidden = mode !== 'typed';
    el.wave.hidden = mode !== 'mic';
    el.transcript.hidden = mode !== 'mic' || !SR;
    el.transcript.textContent = '';
    if (mode === 'typed') { el.typed.value = ''; el.typed.focus(); }
    el.start.hidden = true; el.type.hidden = true; el.stop.hidden = false; el.newTopic.disabled = true;
    el.rec.classList.add('is-live');
    el.timer.textContent = String(LIMIT);
    el.left.style.strokeDashoffset = '0';
    if (mode === 'mic') el.stop.focus({ preventScroll: true });
    run.t0 = performance.now();
    run.tick = () => frame();
    gsap.ticker.add(run.tick);
  }

  // the browser's permission prompt can sit unanswered: say so, and keep "Type instead" open
  function pending(on) {
    if (on) {
      run.pending = true;
      run.label = goLabel.textContent;
      goLabel.textContent = 'Waiting for mic';
      note(el.status, 'Waiting for microphone permission. Allow it in your browser\'s prompt, or type instead.', 'loading');
    } else if (run?.pending) {
      run.pending = false;
      goLabel.textContent = run.label;
      note(el.status, '');
    }
    el.start.toggleAttribute('aria-busy', on);
    el.start.setAttribute('aria-disabled', String(on));
  }

  function startRecognition() {
    const rec = new SR();
    rec.lang = 'en-IN';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      if (run?.rec !== rec) return; // a late result after the round ended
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
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      rec.failed = true; // network or permission: restarting would only fail again
      note(el.status, e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? 'Speech recognition is blocked here. Type what you said when the clock stops.'
        : 'Speech transcription stopped working. Keep speaking, then type roughly what you said.', 'error');
    };
    // Chrome ends recognition after a pause; restart while the clock runs.
    rec.onend = () => { if (run && run.rec === rec && !run.done && !rec.failed) try { rec.start(); } catch { /* already started */ } };
    run.rec = rec;
    try { rec.start(); } catch { /* ignore double start */ }
  }

  function frame() {
    const elapsed = (performance.now() - run.t0) / 1000;
    el.timer.textContent = String(Math.max(0, Math.ceil(LIMIT - elapsed)));
    el.left.style.strokeDashoffset = String(Math.min(100, (elapsed / LIMIT) * 100));
    if (run.analyser) drawWave();
    if (elapsed >= LIMIT) finish();
  }

  function drawWave() {
    const { analyser, buf } = run;
    analyser.getByteTimeDomainData(buf);
    const c = el.wave, g = c.getContext('2d');
    const dpr = Math.min(devicePixelRatio, 2);
    const w = (c.width = c.clientWidth * dpr), h = (c.height = c.clientHeight * dpr);
    // centred bars, one per slice of the buffer
    const bars = 48, step = Math.floor(buf.length / bars), bw = w / bars;
    let sum = 0;
    g.fillStyle = '#ffb23f';
    for (let i = 0; i < bars; i++) {
      let peak = 0;
      for (let j = i * step; j < (i + 1) * step; j++) {
        const v = (buf[j] - 128) / 128;
        sum += v * v;
        peak = Math.max(peak, Math.abs(v));
      }
      const bh = Math.max(3 * dpr, Math.min(h, peak * h * 1.8));
      g.beginPath();
      g.roundRect(i * bw + bw * 0.2, (h - bh) / 2, bw * 0.6, bh, bw * 0.3);
      g.fill();
    }
    const level = Math.min(1, Math.sqrt(sum / (bars * step)) * 4);
    el.rec.style.setProperty('--level', level.toFixed(3));
    set('level', level);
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
    const held = document.activeElement === el.stop || document.activeElement === document.body;
    el.rec.classList.remove('is-live');
    el.rec.style.removeProperty('--level');
    el.live.hidden = true;
    el.stop.hidden = true; el.start.hidden = false; el.type.hidden = false; el.newTopic.disabled = false;
    goLabel.textContent = 'Go again';
    if (held) el.start.focus({ preventScroll: true });

    if (finished.mode === 'mic' && !spoken) {
      // No transcript (unsupported browser or silence): let them type it so the round still counts.
      el.typedBox.hidden = false;
      note(el.status, SR ? 'We could not hear any words. Type what you said, then score it.' : 'Type roughly what you said, then score it.', 'empty');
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
    note(el.status, '');
    el.result.hidden = false;
    const chips = Object.entries(r.fillerWords).map(([w, n]) => `<li>"${esc(w)}" <span>×${n}</span></li>`).join('');
    // the count-up is decoration: screen readers get the final figure once
    const count = (v) => `<span aria-hidden="true" data-count="${v}">${v}</span><span class="sr-only">${v}</span>`;
    el.result.innerHTML = `
      <div class="score__head"><h3 class="label">Your up-skilling diagnostic</h3><span class="score__badge">Estimate</span></div>
      <dl class="score">
        <div class="score__dial" style="--score:${r.fluency}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" /><circle cx="50" cy="50" r="44" pathLength="100" /></svg><dt>Fluency score</dt><dd>${count(r.fluency)}<small>/100</small></dd></div>
        <div><dt>Topic relevance</dt><dd>${count(r.relevance)}<small>/100</small></dd></div>
        <div><dt>Pace (WPM)</dt><dd>${typed ? '–<span class="sr-only">not measured</span>' : count(r.wpm)}</dd></div>
        <div><dt>Filler words</dt><dd>${count(r.fillers)}</dd></div>
      </dl>
      ${chips ? `<p class="label score__heard">Heard</p><ul class="score__chips">${chips}</ul>` : ''}
      <p class="fine">These scores are estimates: a browser's guess from a short transcript, not a judge's verdict.${typed ? ' Pace is not measured when you type.' : ''}</p>
      ${text?.trim() ? `<details class="score__said"><summary>Captured speech</summary><p>${esc(text.trim())}</p></details>` : ''}
      <ul class="ticks score__tips">${r.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      ${meetPanel(site, r)}
      <p class="panel__actions"><button type="button" class="btn" data-share>Share your result</button><a class="btn btn--ghost" href="${esc(site.links.whatsappShareGroup)}" target="_blank" rel="noopener">Share on WhatsApp</a><button type="button" class="textlink" data-again>Try again</button></p>
      <p class="fine" role="status" data-share-note></p>`;
    if (!isStill()) el.result.querySelectorAll('[data-count]').forEach((n) => gsap.fromTo(n, { textContent: 0 }, { textContent: +n.dataset.count, duration: 0.9, ease: 'power3.out', snap: { textContent: 1 } }));
    const say = el.result.querySelector('[data-share-note]'), topic = topics[topicIdx].text;
    el.result.querySelector('[data-share]').addEventListener('click', async () => {
      note(say, 'Making your result card…', 'loading');
      try {
        await (await import('./booth-card.js')).downloadCard(r, typed, topic);
        note(say, 'Card downloaded as interactup-booth-result.png.');
      } catch {
        // a failed import stays failed until a reload
        note(say, 'The result card could not be made. Screenshot this result, or check your connection, reload the page and try another round.', 'error');
      }
    });
    el.result.querySelector('[data-again]').addEventListener('click', () => { el.result.hidden = true; el.newTopic.click(); el.start.focus(); });
  }
}

/** Phones: the first screen is headline, mic and booth; the lead and hero links wait in the About panel below. */
function firstScreenOnPhones() {
  const lead = $('hero-lead'), ctas = $('hero-ctas'), sub = document.querySelector('.sec--hero .deck > .panel > h2 + p');
  if (!lead || !ctas || !sub) return;
  const home = lead.parentElement, phone = matchMedia('(max-width: 760px)');
  const place = () => (phone.matches ? sub.after(lead, ctas) : home.append(lead, ctas));
  phone.addEventListener('change', place);
  if (phone.matches) place();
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
