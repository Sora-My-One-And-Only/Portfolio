import { compactGraphics } from '../../lib/graphics';

/** Keep the gate and the chart independent. A slow volume pass shouldn't soften
 * the lettering inside the globes, and a fast idle button says nothing about
 * the cost of opening the full chart. Only count consecutive visible frames. */
export function spaceBudget(lite = compactGraphics(), full = new URLSearchParams(location.search).get('quality') === 'full') {
  const levels = [0.4, 0.5, 0.62, 0.76, 0.88, 1];
  let level = full ? levels.length - 1 : lite ? 1 : 2;
  let late = 0, early = 0, recovery = 120;
  // A resize has a cost of its own. Don't let it cause the next drop.
  let ignore = 2;
  return {
    get scale() { return levels[level]; },
    // Rebuilding textures is expensive. Restore the lightest view first and
    // wait for sustained headroom before asking for detail again.
    recover() {
      level = late = early = 0;
      recovery = 240;
      ignore = 4;
    },
    sample(ms: number) {
      if (ms <= 0) { late = early = 0; ignore = 2; return false; }
      if (ignore > 0) { ignore--; return false; }
      late = ms > 21 ? late + (ms > 42 ? 3 : 1) : Math.max(0, late - 1);
      early = ms < 18 ? early + 1 : Math.max(0, early - 10);
      if (level > 0 && late >= 9) {
        level -= ms > 55 && level > 1 ? 2 : 1;
        // Avoid oscillating between two render sizes every couple of seconds.
        recovery = Math.min(360, recovery + 60);
      } else if (level < (lite ? 2 : levels.length - 1) && early >= recovery) {
        level++;
        recovery = Math.max(120, recovery - 30);
      } else return false;
      late = early = 0;
      ignore = 4;
      return true;
    },
  };
}
