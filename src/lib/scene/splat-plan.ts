import { clamp } from '../stage/maths';
import type { Box } from './splat-draw';
import { A, B, type Team } from './splat-field';

/** 塗る道具。章ごとに違う：はじけ飛ぶ・ローラー・連発・大筆・バケツ・満ちる・水たまり */
export type Tool = 'gush' | 'roller' | 'shots' | 'brush' | 'bucket' | 'tide' | 'puddle';
export interface Panel { el: HTMLElement; box: Box; team: Team; tool: Tool; seed: number }
export interface Seat { x: number; y: number; w: number; h: number; turn: number }
export interface Plan {
  wide: number; high: number; /** 大きさの基準（1430px の窓で 1） */ unit: number; panels: Panel[];
  road: { x: number; y: number; rest: boolean; wide: number }[]; titles: { el: HTMLElement; text: string; box: Box }[]; /** 貼り紙・彩蛋の居場所。名前は data-seat */ seats: Map<string, Seat>; maps: { x: number; y: number; w: number; h: number; top: number }[]; tops: number[];
}
export const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'];

/** 画面の部品の場所を読んで、壁のどこに、何を塗るかを決める。どれも、壁（ページぜんたい）の左上からの px */
export function survey(root: HTMLElement): Plan {
  const base = root.getBoundingClientRect(), unit = clamp(Math.min(innerWidth / 100, innerHeight * 0.0172) / 14.3, 0.62, 1.8), all = <T extends HTMLElement>(what: string) => [...root.querySelectorAll<T>(what)];
  const box = (el: Element): Box => { const r = el.getBoundingClientRect(); return [r.left - base.left, r.top - base.top, r.right - base.left, r.bottom - base.top]; }, seat = (el: HTMLElement): Seat => { const b = box(el), turn = parseFloat(getComputedStyle(el).getPropertyValue('--turn')) || 0; return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, w: el.offsetWidth / 2, h: el.offsetHeight / 2, turn: turn * Math.PI / 180 }; };
  return {
    wide: Math.max(2, root.clientWidth), high: Math.max(2, root.scrollHeight), unit,
    panels: all('[data-ink]').map((el, i) => { const [team, tool] = el.dataset.ink!.split(' '); return { el, box: box(el), team: (team === 'a' ? A : B) as Team, tool: tool as Tool, seed: i * 1.73 + 0.6 }; }).filter(({ box: b }) => b[2] - b[0] > 8),
    road: all('[data-road]').filter(el => el.offsetParent !== null || el.getClientRects().length > 0).map(el => { const b = box(el); return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, rest: el.dataset.road === 'rest', wide: parseFloat(getComputedStyle(el).getPropertyValue('--wide')) || 1 }; }),
    titles: all('[data-cast]').flatMap(el => { const lines = el.querySelectorAll<HTMLElement>('span[data-word]'); return (lines.length ? [...lines] : [el]).map(one => ({ el: one, text: one.textContent!.trim(), box: box(one) })); }).filter(one => one.text && one.box[2] > one.box[0]),
    seats: new Map(all('[data-seat]').filter(el => el.offsetWidth > 0).map(el => [el.dataset.seat!, seat(el)])),
    maps: all('[data-map]').map(el => { const b = box(el), of = document.getElementById(el.dataset.map!); return { x: b[0], y: b[1], w: b[2] - b[0], h: b[3] - b[1], top: of ? box(of)[1] : 0 }; }),
    tops: IDS.map(id => { const el = document.getElementById(id); return el ? box(el)[1] : 0; }),
  };
}
/** 専用ページのうしろの壁：紙の両脇から、2 色の墨が、少しだけのぞく */
export function aside(): Plan {
  const [wide, high] = [document.documentElement.clientWidth, innerHeight], unit = clamp(Math.min(innerWidth / 100, innerHeight * 0.0172) / 14.3, 0.62, 1.8), none = document.createElement('i'), at = (x: number, y: number, w: number, h: number): Box => [wide * x, high * y, wide * (x + w), high * (y + h)];
  return { wide, high, unit, road: [], titles: [], seats: new Map(), maps: [], tops: [0], panels: [{ el: none, box: at(-0.06, 0.52, 0.17, 0.60), team: B, tool: 'gush', seed: 2.4 }, { el: none, box: at(0.90, -0.10, 0.18, 0.62), team: A, tool: 'gush', seed: 5.1 }, { el: none, box: at(0.82, 0.90, 0.24, 0.2), team: B, tool: 'gush', seed: 7.7 }] };
}
