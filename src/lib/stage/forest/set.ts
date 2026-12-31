import { Group, type Object3D } from 'three';
import type { Egg } from '../../forest/link';
import { LOOK, type Look, R, sheet } from '../../forest/view';
import type { Colours, Light } from './days';
import { chapterAt } from './land';

/** 部品の、窓の中での四角（px） */
export interface Seat { x: number; y: number; w: number; h: number }
/** 板の上での四角（m）。x は横のまんなか、y は下の端（どちらも、章の線のまんなかの地面から） */
export interface Slot { x: number; y: number; w: number; h: number }
/** 章の物に、毎コマ渡すもの */
export interface Beat { /** 章の線からの、回り具合（ラジアン。0 で、正面） */ angle: number; time: number; dt: number; now: Light; year: Colours; /** 夜の深さ（0〜1） */ night: number; calm: boolean; at(egg: Egg): number; look(egg: Egg): number }
/** 押せる物：指す所（one の中の、at の高さ）と大きさ、話す人の頭の上 */
export interface Mark { one: Object3D; up: number; r: number; mouth: Object3D; above?: number; /** 頭の上に、文章や絵がある所では、言葉を、頭の横へ出す（1 が右、-1 が左） */ to?: -1 | 1; /** 狭い版面の帯では */ slim?: { above: number; to?: -1 | 1 } }
/** 章の灯り：場所（x・章の線から奥・高さ）・色・強さ */
export type Lamp = [x: number, s: number, up: number, hex: string, power: number];
export interface Scene { all: Group; lamps?: Lamp[]; eggs?: Partial<Record<Egg, Mark>>; /** 部品の大きさに合わせて、作り直す */ fit?(seat: (name: string, ahead?: number) => Slot | null, /** 部品の中の、上から v（0〜1）の所の、奥にある地面 */ hit: (name: string, v?: number) => [number, number] | null, /** 狭い版面の帯。物を、まんなかへ寄せる */ slim: boolean): void; tick(beat: Beat): void; drop(): void }
/** 文章の板と同じ向きに立てた入れ物。横が x、板に沿った上が y（m） */
export function plane(chapter: number, ahead = 0) { const one = new Group(), a = (chapterAt(chapter) + ahead) / R; one.position.set(0, R * Math.cos(a), -R * Math.sin(a)); one.rotation.x = -a - (LOOK.tilt * Math.PI) / 180; return one; }
/** px の四角を、板の上の m に直す */
export function slot(seat: Seat | null, W: number, H: number, ahead = 0, look: Look = LOOK): Slot | null { if (!seat) return null; const { unit, base } = sheet(look, H, ahead); return { x: (look.side ?? 0) + (seat.x + seat.w / 2 - W / 2) / unit, y: (H / 2 - seat.y - seat.h) / unit - base, w: seat.w / unit, h: seat.h / unit }; }
