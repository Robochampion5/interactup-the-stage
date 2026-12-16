// The header: a collapsible side rail from 1024px, a full-screen menu below it.
import { findSections } from './side-scroller.js';
import { scrollToTarget } from '../scroll.js';
import { store } from '../state.js';

const $ = (s) => document.querySelector(s);

export function initHeader() {
  const root = document.documentElement, nav = $('#site-nav'), toggle = $('.bar__toggle'), menu = $('.bar__menu');
  const roomy = matchMedia('(min-width: 1200px)');
  let choice = store.get('iu-nav'); // 'open' | 'closed' | null: follow the page

  let painted = '';
  const paint = () => {
    const open = choice ? choice === 'open' : roomy.matches && scrollY < innerHeight * 0.4;
    if (painted === `${open} ${choice}`) return; // runs on every scroll event: write only on change
    painted = `${open} ${choice}`;
    root.classList.toggle('nav-open', open);
    root.classList.toggle('nav-held', choice === 'open');
    root.classList.toggle('nav-auto', !choice);
    toggle.setAttribute('aria-expanded', String(open));
    const label = open ? 'Collapse navigation' : 'Expand navigation';
    toggle.setAttribute('aria-label', label);
    toggle.querySelector('.bar__text').textContent = open ? 'Collapse' : 'Expand';
  };
  let moving = 0;
  toggle.addEventListener('click', () => {
    choice = root.classList.contains('nav-open') ? 'closed' : 'open';
    store.set('iu-nav', choice);
    root.classList.add('nav-moving'); // will-change only while the pill moves
    clearTimeout(moving); moving = setTimeout(() => root.classList.remove('nav-moving'), 460);
    paint();
    dispatchEvent(new Event('resize')); // the 3D canvas and scroll positions follow the new width
  });
  // auto open and close follow the scroll only once it settles, so the pill never flickers while scrolling
  let settle = 0;
  addEventListener('scroll', () => { clearTimeout(settle); settle = setTimeout(paint, 180); }, { passive: true });
  roomy.addEventListener('change', paint);
  paint();

  $(`#site-nav a[href="/${document.body.dataset.page.replace(/(index)?\.html$/, '')}"]`)?.setAttribute('aria-current', 'page');

  // full-screen menu: everything behind it goes inert, so Tab stays between the header and the menu
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    root.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Menu';
    for (const el of document.querySelectorAll('.skip, main, .footer, #portal, .rail')) el.inert = open;
  };
  const here = $('.bar__here'), phone = matchMedia('(max-width: 760px)');
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    if (open) { // the page's own sections, read when asked so late renders are included
      const sections = findSections();
      here.hidden = sections.length < 2;
      here.querySelector('ul').replaceChildren(...sections.map((s) => {
        const li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button';
        b.textContent = s.name;
        b.addEventListener('click', () => {
          setMenu(false);
          // without Lenis, scrollToTarget ignores scroll-margin and the header would cover the section top
          if (phone.matches && matchMedia('(prefers-reduced-motion: reduce)').matches) s.el.scrollIntoView();
          else scrollToTarget(s.el);
        });
        li.append(b);
        return li;
      }));
    }
    setMenu(open);
    if (open) nav.querySelector('a').focus();
  });
  nav.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
  // phones: Tab cycles through the header and the menu, never out to the browser chrome
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !phone.matches || !nav.classList.contains('is-open')) return;
    const items = [...$('.bar').querySelectorAll('a[href], button, select')].filter((el) => el.getClientRects().length);
    const i = items.indexOf(document.activeElement);
    e.preventDefault();
    items[(i < 0 ? 0 : i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
  });
  document.addEventListener('keydown', (e) => e.key === 'Escape' && nav.classList.contains('is-open') && (setMenu(false), menu.focus()));
  matchMedia('(min-width: 1024px)').addEventListener('change', (e) => e.matches && setMenu(false));
}
