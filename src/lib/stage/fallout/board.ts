import type { PerspectiveCamera } from 'three';
import type { Pane } from '../aim';
import { INK } from './print';
import type { Field, Sheet } from './paper';

/** 画面の部品から読んだ、1 枚の海報の割り付け（px。紙の左上が原点） */
export interface Spread { w: number; h: number; pane: Pane; fields: Field[]; /** 破らない所 */ keeps: Pane[]; /** 放射の光の中心 */ rays?: [number, number]; rim: [number, number]; /** 版面が変わったかを見分ける名前 */ key: string }
/**
 * 章の部品から、海報の割り付けを読む。
 * data-pane：絵を収める所／data-rays：うしろの、放射の光の中心／data-field="色 傾き 角の丸み 枠の太さ"：文章の下に刷る色の面（破らない）／data-keep：刷らないが、破らない所
 */
export function spreadOf(root: HTMLElement, band: boolean, bar: number, u: number): Spread {
  const home = root.getBoundingClientRect(), [w, h] = [root.offsetWidth, root.offsetHeight], inside = (one: Element): Pane => { const r = one.getBoundingClientRect(); return { x: r.left - home.left, y: r.top - home.top, w: r.width, h: r.height }; }, full: Pane = { x: 0, y: 0, w, h };
  if (band) return { w, h, pane: full, fields: [], keeps: [], rim: [7, 7], key: `${Math.round(w)}x${Math.round(h)}` };
  const pane = root.querySelector('[data-pane]'), fields = [...root.querySelectorAll<HTMLElement>('[data-field]')].map(one => { const [ink, lean = 0, round = 0, rim = 0] = one.dataset.field!.split(' '); return { ...inside(one), tint: INK[ink as keyof typeof INK] ?? INK.cream, lean: +lean * u, round: +round * u, rim: +rim * u }; }).map(one => ({ ...one, round: Math.min(one.round, one.w / 2, one.h / 2) })).filter(one => one.w > 4), keeps = [...root.querySelectorAll<HTMLElement>('[data-field]:not([data-loose]), [data-keep]')].map(inside).filter(one => one.w > 4);
  const sun = root.querySelector('[data-rays]'), hub = sun && inside(sun); if (bar > 8) keeps.push({ x: -40, y: -40, w: w + 80, h: bar + 30 });
  const all = { w, h, pane: pane ? inside(pane) : full, fields, keeps, ...(hub ? { rays: [hub.x + hub.w / 2, hub.y + hub.h / 2] as [number, number] } : {}), rim: [bar, 14 * u] as [number, number] }; return { ...all, key: JSON.stringify([w, h, all.pane, fields, hub, bar], (_, one) => (typeof one === 'number' ? Math.round(one) : one)) };
}
/** 絵の中の場所（m。構えの真ん中から）を、紙の上の px に直す */
export const holesOf = (tears: { x: number; y: number; rx: number; ry: number }[], pane: Pane, unit: number, open: number) => tears.map(one => ({ x: pane.x + pane.w / 2 + one.x * unit, y: pane.y + pane.h / 2 - one.y * unit, rx: one.rx * unit, ry: one.ry * unit, open }));
/** 刷るときの値（色・放射の光の中心） */
export const sheetOf = ({ fields, pane, rim, rays: hub }: Spread, sky: [string, string], rays: [number, number, number] | undefined, unit: number): Sheet => ({ fields, sky, rim, rays: rays && [hub?.[0] ?? pane.x + pane.w / 2 + rays[0] * unit, hub?.[1] ?? pane.y + pane.h / 2 - rays[1] * unit, rays[2]] });
/** 画面の部品（px）が、奥行き z の面の上で、どこに当たるか（m） */
export function onPlane(camera: PerspectiveCamera, rect: Pane, w: number, h: number, z: number) {
  const e = camera.projectionMatrix.elements, far = camera.position.z - z, x = (px: number) => camera.position.x + ((px / w * 2 - 1) + e[8]) / e[0] * far, y = (py: number) => camera.position.y + ((1 - py / h * 2) + e[9]) / e[5] * far; return { x0: x(rect.x), x1: x(rect.x + rect.w), y0: y(rect.y + rect.h), y1: y(rect.y) };
}
/** 破れ方：着いてから、3 回に分けて、びりっと破れる（返すのは、開き具合） */
export const RIPS: [at: number, long: number, much: number][] = [[0.30, 0.16, 0.46], [0.72, 0.14, 0.26], [1.06, 0.20, 0.28]];
export const ripped = (t: number) => RIPS.reduce((all, [at, long, much]) => { const k = Math.min(1, Math.max(0, (t - at) / long)); return all + much * (1 - (1 - k) ** 3); }, 0);
/** 段々の形の切り抜き。under なら、紙の下に残っている側 */
export const stairs = (edges: number[], w: number, h: number, under: boolean) => { const step = w / edges.length, points = edges.flatMap((y, k) => [[k * step, y], [(k + 1) * step, y]]).reverse(); return `polygon(${[...(under ? [[0, h], [w, h]] : [[0, 0], [w, 0]]), ...points].map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`; };
