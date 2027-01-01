import { type PerspectiveCamera, Vector3 } from 'three';
import { fasten, type Sheet } from './sheet';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** 場面の中のものを押せる、見えないボタンの場所と、大きさ（半径 m）。null の間は押せない */
export type Spots = Record<string, { at: Vector3; r: number } | null>;
/** 名前や札を立てる場所と、それを見せる章 */
export type Places = Record<string, { at: Vector3; stop: number }>;

/** 画面の部品を、場面の中のものに合わせる：章の札を濃くする（data-near）・物の面に重ねる（data-sheet）・名前の場所（data-place）・隠れたボタン（data-spot） */
export function marks(canvas: HTMLCanvasElement, root: string) {
  const v = new Vector3(), w = new Vector3();
  let pins: ReturnType<typeof fasten> | null = null, eye: PerspectiveCamera | null = null;
  return {
    sync(camera: PerspectiveCamera, p: number, { sheets, spots = {}, places = {} }: { sheets?: Record<string, Sheet>; spots?: Spots; places?: Places }) {
      if (camera !== eye) { eye = camera; pins = fasten(canvas, camera); }
      const [wide, high] = [canvas.clientWidth, canvas.clientHeight], flat = (at: Vector3) => { v.copy(at).project(camera); return [(v.x + 1) / 2 * wide, (1 - v.y) / 2 * high] as const; };
      let show = false;
      for (const one of document.querySelectorAll<HTMLElement>(`${root} [data-near]`)) {
        // 表紙のものはすぐに消し、ほかの章のものは、近づいてくる間から見せる
        const n = +one.dataset.near!, k = clamp((n ? 1.55 : 1.3) - Math.abs(p - n) * (n ? 4.4 : 9)), next = String(+k.toFixed(2));
        if (one.style.opacity !== next) one.style.opacity = next;
        one.toggleAttribute('data-away', k < 0.5);
        show ||= k > 0 && n > 0;
      }
      if (show && sheets) pins!.lay(sheets);
      for (const one of document.querySelectorAll<HTMLElement>(`${root} [data-place]`)) { const spot = places[one.dataset.place!]; if (!spot || Math.abs(p - spot.stop) > 0.5) continue; const [x, y] = flat(spot.at); one.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; }
      for (const one of document.querySelectorAll<HTMLElement>(`${root} [data-spot]`)) {
        const spot = spots[one.dataset.spot!];
        if (!spot) { one.toggleAttribute('data-away', true); continue; }
        const [x, y] = flat(spot.at), far = w.copy(spot.at).applyMatrix4(camera.matrixWorldInverse).z, r = Math.max(24, spot.r / -far / Math.tan(camera.fov * Math.PI / 360) * high / 2);
        one.toggleAttribute('data-away', far > -0.5 || x < -r || x > wide + r || y > high + r || y < -r);
        one.style.transform = `translate(${(x - r).toFixed(1)}px, ${(y - r).toFixed(1)}px)`; one.style.width = one.style.height = `${(r * 2).toFixed(0)}px`;
      }
    },
  };
}
