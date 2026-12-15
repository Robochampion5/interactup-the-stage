// Shared state the DOM modules write and the 3D scene reads every frame.
export const state = {
  audience: 'student',
  level: 0,          // live mic level 0..1 from the booth
  streak: 0,
  paused: false,
  city: null,        // city picked on the map
  campusCity: null,  // city in the chapter builder
  briefCity: null,   // city in the partnership brief
};
export const bus = new EventTarget();
export function set(key, value) {
  state[key] = value;
  bus.dispatchEvent(new Event(key));
}

export const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode: state lives for this visit only */ } },
};
