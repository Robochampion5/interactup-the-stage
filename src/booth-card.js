import { SITE_URL } from './site-url.js';
// The shareable result card. Loaded only when someone asks for it (see booth.js).
const INK = '#0F0C0A', WING = '#1C1714', RIG = '#3B322B', DUST = '#A89C8F', HOUSE = '#F4ECE1', GOLD = '#FFB23F';
const DISPLAY = '"Big Shoulders Display Variable", sans-serif', TEXT = '"Hanken Grotesk Variable", sans-serif';

/** Draws the scorecard on a 1080x1350 (4:5 feed) canvas in the site's colours and downloads it as a PNG. */
export async function downloadCard(r, typed, topic) {
  await Promise.all([`400 48px Limelight`, `800 64px ${DISPLAY}`, `500 28px ${TEXT}`].map((f) => document.fonts.load(f).catch(() => {})));
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1350;
  const g = c.getContext('2d');
  const write = (text, x, y, font, color, max) => { g.font = font; g.fillStyle = color; g.fillText(text, x, y, max); };
  const box = (x, y, w, h, radius) => { g.beginPath(); g.roundRect(x, y, w, h, radius); g.fillStyle = WING; g.fill(); g.strokeStyle = RIG; g.lineWidth = 2; g.stroke(); };

  g.fillStyle = INK; g.fillRect(0, 0, 1080, 1350);
  const spot = g.createRadialGradient(540, -80, 0, 540, -80, 1000);
  spot.addColorStop(0, 'rgba(255,178,63,0.3)'); spot.addColorStop(1, 'rgba(255,178,63,0)');
  g.fillStyle = spot; g.fillRect(0, 0, 1080, 1350);

  g.textAlign = 'center';
  write('InteractUp', 540, 112, '400 52px Limelight, serif', GOLD);
  write('30-second speaker booth', 540, 160, `500 28px ${TEXT}`, DUST);
  g.font = `700 60px ${DISPLAY}`; g.fillStyle = HOUSE;
  const lines = wrap(g, topic, 920, 3);
  lines.forEach((l, i) => g.fillText(l, 540, 262 + i * 68 + (3 - lines.length) * 34));

  // score dial
  const arc = (to, color) => { g.beginPath(); g.arc(540, 690, 210, -Math.PI / 2, -Math.PI / 2 + to * Math.PI * 2); g.strokeStyle = color; g.lineWidth = 30; g.lineCap = 'round'; g.stroke(); };
  arc(1, RIG);
  if (r.fluency) arc(r.fluency / 100, GOLD);
  write(String(r.fluency), 540, 735, `800 200px ${DISPLAY}`, HOUSE);
  write('out of 100', 540, 795, `500 28px ${TEXT}`, DUST);
  write('Fluency score (estimate)', 540, 966, `600 34px ${TEXT}`, HOUSE);

  [['Topic relevance', `${r.relevance}/100`], ['Pace (WPM)', typed ? 'typed' : String(r.wpm)], ['Filler words', String(r.fillers)]].forEach(([k, v], i) => {
    const x = 70 + i * 320;
    box(x, 1020, 300, 170, 20);
    write(v, x + 150, 1108, `800 72px ${DISPLAY}`, GOLD, 260);
    write(k, x + 150, 1155, `500 28px ${TEXT}`, DUST, 260);
  });
  write('Scores are estimates from a browser transcript.', 540, 1255, `400 26px ${TEXT}`, DUST);
  write('Try it at ' + SITE_URL.replace(/^https:\/\//, ''), 540, 1300, `600 32px ${TEXT}`, HOUSE);

  const a = document.createElement('a');
  a.download = 'interactup-booth-result.png';
  a.href = c.toDataURL('image/png');
  a.click();
}

function wrap(g, text, max, lines) {
  const out = [];
  let line = '';
  for (const w of text.split(' ')) {
    if (g.measureText(`${line} ${w}`).width > max && line) { out.push(line); line = w; } else line = line ? `${line} ${w}` : w;
  }
  out.push(line);
  if (out.length > lines) out.splice(lines - 1, out.length, `${out[lines - 1]}…`);
  return out;
}
