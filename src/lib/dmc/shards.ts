import type { Cut, P2 } from './cuts';

export const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'];
const px = (v: number) => v.toFixed(1), inner = (i: number) => document.querySelector<HTMLElement>(`#${IDS[i]} .dm-in`);
type Box = [x: number, y: number, right: number, bottom: number];

/**
 * 文章も、うしろの絵と同じ形に切る。片ごとに、章の中身の写しを 1 枚ずつ作り、その片の形に切り抜いて、絵の片と一緒に動かす。
 * 次の章の文章は、片と片のすき間にだけ見せる
 */
export function shards() {
  let layer: HTMLElement | null = null, made: Cut | null = null, from = -1, parts: HTMLElement[] = [];
  const clip = (one: HTMLElement | null, shape: string) => { if (one && one.style.clipPath !== shape) one.style.clipPath = shape; };
  function clear() { layer?.remove(); layer = null; made = null; if (from >= 0) inner(from)?.style.removeProperty('opacity'); from = -1; parts = []; }
  function build(a: number, cut: Cut) {
    clear(); const one = inner(a), section = one?.closest<HTMLElement>('.dm-chapter'), world = one?.closest('.world-dmc'); if (!one || !section || !world) return; from = a; made = cut;
    const boxes = new Map<Element, Box>(), pictures = [...one.querySelectorAll('canvas')]; for (const child of one.querySelectorAll('*')) { const r = child.getBoundingClientRect(); boxes.set(child, [r.left, r.top, r.right, r.bottom]); }
    // 片の外にあるものは、見えないようにするだけ（取り除くと、残りの並びがずれる）
    const trim = (old: Element, copy: Element, box: Box, depth: number) => { [...old.children].forEach((child, k) => { const [x, y, right, bottom] = boxes.get(child)!, twin = copy.children[k]; if (!twin) return; const empty = right - x < 1 || bottom - y < 1; if (!empty && (right < box[0] || x > box[2] || bottom < box[1] || y > box[3])) (twin as HTMLElement).style.visibility = 'hidden'; else if (depth < 5) trim(child, twin, box, depth + 1); }); };
    const template = one.cloneNode(true) as HTMLElement; template.style.cssText = ''; layer = document.createElement('div'); layer.className = 'dm-shards'; layer.inert = true; layer.setAttribute('aria-hidden', 'true');
    parts = cut.pieces.map(({ poly, mid }) => {
      const shard = document.createElement('div'), stage = document.createElement('div'), copy = template.cloneNode(true) as HTMLElement, xs = poly.map(p => p[0]), ys = poly.map(p => p[1]); trim(one, copy, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], 0);
      copy.querySelectorAll('canvas').forEach((canvas, k) => { if (canvas.width && pictures[k]?.width) canvas.getContext('2d')?.drawImage(pictures[k], 0, 0); }); shard.className = `${section.className} dm-shard`; stage.className = 'dm-stage'; shard.style.clipPath = `polygon(${poly.map(([x, y]) => `${px(x)}px ${px(y)}px`).join(',')})`; shard.style.transformOrigin = `${px(mid[0])}px ${px(mid[1])}px`; stage.append(copy); shard.append(stage); layer!.append(shard); return shard;
    });
    world.append(layer); one.style.opacity = '0';
  }
  return {
    clear,
    /** a の章を切って、b の章を見せる。b が無ければ、切らずに、a だけを見せる */
    show(a: number, b: number | null, cut: Cut | null, f: number, w: number, h: number) {
      if (b === null || !cut) { if (layer) clear(); IDS.forEach((_, i) => { const one = inner(i); clip(one, i === a ? '' : 'inset(50%)'); one?.toggleAttribute('data-out', i !== a); }); return; }
      if (made !== cut || from !== a) build(a, cut); let holes = `M0 0H${w}V${h}H0Z`;
      cut.pieces.forEach(({ poly, mid }, i) => { const { x, y, turn } = cut.move(i, f), [c, s] = [Math.cos(turn), Math.sin(turn)]; if (parts[i]) parts[i].style.transform = `translate(${px(x)}px,${px(y)}px) rotate(${turn.toFixed(4)}rad)`; holes += poly.map(([u, v]: P2, k) => { const [p, q] = [u - mid[0], v - mid[1]]; return `${k ? 'L' : 'M'}${px(p * c - q * s + mid[0] + x)} ${px(p * s + q * c + mid[1] + y)}`; }).join('') + 'Z'; });
      IDS.forEach((_, i) => { const one = inner(i); clip(one, i === b ? `path(evenodd, "${holes}")` : 'inset(50%)'); one?.toggleAttribute('data-out', i !== b || f < 0.9); });
    },
    /** 切り抜きをやめて、ふつうの流れに戻す */
    drop() { clear(); IDS.forEach((_, i) => { const one = inner(i); if (one) { one.style.clipPath = ''; one.removeAttribute('data-out'); } }); },
  };
}
