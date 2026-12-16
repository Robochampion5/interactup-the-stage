import { esc } from '../render.js';
import { note } from '../state.js';
import { fillTemplate } from './match.js';
import { download, mailto, whatsapp } from './share.js';

const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const escIcs = (s) => s.replace(/[\;,]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');

// RFC 5545 §3.1: lines over 75 octets continue on the next line after a space
const fold = (line) => {
  const bytes = (c) => new TextEncoder().encode(c).length;
  let out = '', n = 0;
  for (const ch of line) {
    if (n + bytes(ch) > 74) { out += '\r\n '; n = 1; }
    out += ch;
    n += bytes(ch);
  }
  return out;
};

/** A one-hour calendar reminder as an .ics file (RFC 5545), starting at 10:00 local time on the day. */
export function icsFile({ title, body, day, uid }) {
  const start = new Date(`${day}T10:00:00`), end = new Date(start.getTime() + 3600e3);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//InteractUp//Join reminder//EN', 'BEGIN:VEVENT', `UID:${uid}`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${escIcs(title)}`, `DESCRIPTION:${escIcs(body)}`, 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n');
}

/** A Join button on every initiative card opens a drawer: WhatsApp, email and an .ics reminder. */
export function initJoin(site) {
  const j = site.join, inWeek = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  document.querySelectorAll('.programme__list li .more-body').forEach((body) => {
    const item = site.programme.items.find((i) => `init-${i.id}-more` === body.id);
    if (!item) return;
    const f = (k) => `${body.id}-${k}`;
    const title = esc(fillTemplate(j.title, { name: item.name }));
    const card = body.closest('li');
    card.insertAdjacentHTML('beforeend', `<button type="button" class="btn btn--small join-open" aria-haspopup="dialog">Join<span class="sr-only"> ${esc(item.name)}</span></button>
      <dialog class="drawer" aria-labelledby="${f('t')}" data-lenis-prevent><div class="drawer__in">
      <div class="drawer__head"><h3 id="${f('t')}">${title}</h3><button type="button" class="btn btn--small btn--ghost" data-close>Close</button></div>
      <form class="join" aria-label="${title}">
      <label class="field"><span class="label">${esc(j.name)}</span><input id="${f('n')}" name="person" autocomplete="name"></label>
      <label class="field"><span class="label">${esc(j.why)}</span><input id="${f('w')}" name="why" placeholder="${esc(j.whyPh)}"></label>
      <label class="field"><span class="label">${esc(j.date)}</span><input id="${f('d')}" name="day" type="date" value="${inWeek}"></label>
      <p class="join__out"><a class="btn btn--small" data-wa target="_blank" rel="noopener" href="#">${esc(j.wa)}</a><a class="btn btn--small btn--ghost" data-mail href="#">${esc(j.email)}</a><button type="button" class="textlink" data-ics>${esc(j.ics)}</button></p>
      <p class="fine" role="status"></p></form></div></dialog>`);
    const drawer = card.querySelector('.drawer');
    // showModal gives Escape, the focus trap and focus back to the Join button
    // Safari does not focus a clicked button, so focus it first or there is nothing to return to
    card.querySelector('.join-open').addEventListener('click', (e) => { e.currentTarget.focus(); drawer.showModal(); });
    drawer.addEventListener('click', (e) => (e.target === drawer || e.target.closest('[data-close]')) && drawer.close());
    const form = card.querySelector('.join');
    const text = () => fillTemplate(j.message, { name: item.name, person: form.person.value, why: form.why.value });
    const links = () => { form.querySelector('[data-wa]').href = whatsapp(text(), site.links.teamNumber); form.querySelector('[data-mail]').href = mailto(fillTemplate(j.title, { name: item.name }), text()); };
    form.addEventListener('input', links);
    form.addEventListener('submit', (e) => e.preventDefault());
    links();
    form.querySelector('[data-ics]').addEventListener('click', () => {
      const ics = icsFile({ title: fillTemplate(j.icsTitle, { name: item.name }), body: fillTemplate(j.icsBody, { name: item.name, community: site.links.whatsappCommunity }), day: form.day.value || inWeek, uid: `${item.id}-${Date.now()}@interactup` });
      download(URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), `interactup-${item.id}.ics`);
      note(form.querySelector('[role=status]'), j.icsDone);
    });
  });
}
