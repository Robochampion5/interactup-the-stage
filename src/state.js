// Shared state the DOM modules write and the 3D scene reads every frame.
export const state = {
  audience: 'student',
  level: 0,          // live mic level 0..1 from the booth
  streak: 0,
  paused: false,
  city: null,        // city picked on the map
  people: null,      // last Find your people result: { bg, goal, city, people }
};
export const bus = new EventTarget();
export function set(key, value) {
  state[key] = value;
  bus.dispatchEvent(new Event(key));
}

/** Status line. A kind (loading, denied, error, empty) gives it the shared look in states.css. */
export function note(el, text, kind) {
  el.textContent = text;
  if (kind) el.dataset.state = kind;
  else delete el.dataset.state;
}

/** Reduced motion, or the footer's motion switch. */
export const isStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches || store.get('iu-3d') === 'off';
export const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode: state lives for this visit only */ } },
};
