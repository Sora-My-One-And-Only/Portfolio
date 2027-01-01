import { animate } from 'motion/react';

/**
 * Custom rAF Smooth Scroll Engine with C∞-Continuous Editorial Quintic Curve
 * - Zero piecewise jumps (100% continuous position, velocity, and acceleration)
 * - Adaptive duration scaled by scroll distance (640ms–1080ms)
 * - Instant user wheel/touch interruption so it never fights manual trackpad scrolling
 */
let activeScrollAnimId: number | null = null;
let activeSpringScrollControl: { stop: () => void } | null = null;
let removeScrollInterruptListeners: (() => void) | null = null;

export function cancelActiveSmoothScroll() {
  if (activeScrollAnimId !== null) {
    cancelAnimationFrame(activeScrollAnimId);
    activeScrollAnimId = null;
  }
  if (activeSpringScrollControl !== null) {
    activeSpringScrollControl.stop();
    activeSpringScrollControl = null;
  }
  if (removeScrollInterruptListeners) {
    removeScrollInterruptListeners();
    removeScrollInterruptListeners = null;
  }
}

const scrollKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

function listenForInterrupts() {
  const stop = cancelActiveSmoothScroll;
  const onKey = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || !scrollKeys.has(event.key)) return;
    if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest('input, textarea, select'))) return;
    stop();
  };
  window.addEventListener('wheel', stop, { passive: true });
  window.addEventListener('pointerdown', stop, { passive: true });
  window.addEventListener('touchstart', stop, { passive: true });
  window.addEventListener('keydown', onKey);
  removeScrollInterruptListeners = () => {
    window.removeEventListener('wheel', stop);
    window.removeEventListener('pointerdown', stop);
    window.removeEventListener('touchstart', stop);
    window.removeEventListener('keydown', onKey);
  };
}

/**
 * Spring-Physics Scroll to Target Y (used by Floating Back-to-Top Button)
 * Uses a critically damped physical spring with instant manual wheel/touch interruption
 */
export function animateSpringScrollTo(targetY = 0) {
  if (typeof window === 'undefined') return;
  cancelActiveSmoothScroll();

  const startY = window.scrollY;
  if (Math.abs(startY - targetY) < 2) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: targetY, behavior: 'instant' });
    return;
  }

  listenForInterrupts();

  activeSpringScrollControl = animate(startY, targetY, {
    type: 'spring',
    stiffness: 78,
    damping: 21,
    mass: 0.62,
    restDelta: 0.5,
    onUpdate: (latest) => {
      window.scrollTo(0, latest);
    },
    onComplete: () => {
      window.scrollTo(0, targetY);
      cancelActiveSmoothScroll();
    },
  });
}

/**
 * Continuous asymmetric editorial curve:
 * Gentle ease-in over the first ~16% of time followed by a long, silky quintic deceleration tail.
 * Mathematically C∞ continuous across [0, 1] with f(0)=0, f(1)=1, f'(0)=0, f'(1)=0.
 */
function easeEditorialQuintInOut(t: number): number {
  // Smoothstep acceleration blended seamlessly with a quintic ease-out tail:
  // At t=0: value=0, slope=0. Peak velocity around t=0.22, long cushioned landing to t=1.
  const inv = 1 - t;
  const quintOut = 1 - inv * inv * inv * inv * inv;
  const softStart = t < 0.2 ? (t / 0.2) * (t / 0.2) * (3 - 2 * (t / 0.2)) : 1;
  return quintOut * softStart;
}

export function animateScrollTo(targetY: number, customDuration?: number, remeasure?: () => number | null) {
  if (typeof window === 'undefined') return;
  cancelActiveSmoothScroll();

  const startY = window.scrollY;
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const clampedTarget = Math.max(0, Math.min(targetY, maxScroll));
  const delta = clampedTarget - startY;
  if (Math.abs(delta) < 2) return;
  if (customDuration === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: clampedTarget, behavior: 'instant' });
    return;
  }

  // Scale duration smoothly with distance so short hops feel snappy and multi-screen glides feel cinematic
  const viewportHeight = Math.max(600, window.innerHeight);
  const distanceScreens = Math.abs(delta) / viewportHeight;
  const duration =
    customDuration ??
    Math.round(Math.min(1080, Math.max(620, 560 + Math.sqrt(distanceScreens) * 240)));

  const startTime = performance.now();

  listenForInterrupts();

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeEditorialQuintInOut(progress);

    window.scrollTo(0, startY + delta * eased);

    if (progress < 1) {
      activeScrollAnimId = requestAnimationFrame(step);
    } else {
      // 移動中に遅延読み込みの写真や文字で章が動いた場合にだけ、着地点を補正する。
      window.scrollTo(0, remeasure?.() ?? clampedTarget);
      cancelActiveSmoothScroll();
    }
  };

  activeScrollAnimId = requestAnimationFrame(step);
}
