type Listener = () => void;

const listeners = new Set<Listener>();
let queued = false;
let bound = false;

function flush() {
  queued = false;
  listeners.forEach((fn) => fn());
}

function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(flush);
}

/**
 * Subscribes to scroll and resize through one shared, rAF-throttled listener.
 * Lenis moves the real window scroll position, so plain scroll events are enough here.
 * The callback runs once immediately so it can paint its initial state.
 * Returns an unsubscribe function.
 */
export function subscribeScroll(fn: Listener) {
  if (typeof window === "undefined") return () => {};
  listeners.add(fn);
  if (!bound) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    bound = true;
  }
  fn();
  return () => {
    listeners.delete(fn);
  };
}

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
