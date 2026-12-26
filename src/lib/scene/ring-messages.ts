import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poke, poked, tell } from '../stage/egg';
import type { Framing } from './plates';
import { aboveList, aboveTitle, across, jarHome, onBank, onFloor, onHall, onHill, stand, TALL, underLead, upward, type Spot } from './ring-ground';
import { ghost, shine } from './ring-mist';
import { ramp, type Moment } from './runner';
import type { Sprite } from './sprites';

/**
 * 地面に光る、ほかの世界の兔の書き置き。押すと、書いた兔の幻影が身ぶりをして、文が読める。
 * 「いいね」を付けると、遠くで戦っている書いた本人の、体力が戻る（帯が満ちて、幻影が喜ぶ）。文は worlds/ring/RingMessage.tsx
 */
export type MessageId = 'jar' | 'wall' | 'mail' | 'bug' | 'view' | 'gone';

interface Note {
  /** 見える場面の番号（ring-land.ts の plates） */
  plate: number;
  sign: string;
  /** 真上から描いた文字を、地面に寝かせて見える分だけ縮める */
  flat: number;
  /** 幻影の身ぶりと、頭のてっぺん（m） */
  pose: string;
  tall: number;
  at: (aspect: number) => Spot;
  /** 幻影の立つ所 */
  by: (aspect: number) => Spot;
  /** 置く所があるか（書かなければ、いつもある） */
  fits?: (aspect: number) => boolean;
}

const SIDE = TALL ? 0.20 : 0.13, ROW = TALL ? 0.655 : 0.47, BEHIND = TALL ? 0.045 : 0.065;
/** 連絡先の、光る兔の印の両わき */
const beside = (aspect: number, x: number, back = 0) => onFloor(across(aspect, x), upward(aspect, underLead(ROW) + back));
const NOTES: Record<Exclude<MessageId, 'view' | 'gone'>, Note> = {
  jar: {
    plate: 0, sign: 'sign-0', flat: 0.30, pose: 'point', tall: 1.62,
    at: aspect => { const [x, y] = jarHome(aspect).q; return TALL ? onHill(x - 0.056, Math.max(y - 0.006, aboveTitle(aspect))) : onHill(x - 0.098, y - 0.014); },
    by: aspect => { const [x, y] = jarHome(aspect).q; return TALL ? onHill(x - 0.064, Math.max(y - 0.006, aboveTitle(aspect)) + 0.014) : onHill(x - 0.106, y + 0.010); },
  },
  wall: {
    plate: 2, sign: 'sign-1', flat: 0.26, pose: 'hush', tall: 1.34,
    at: aspect => onHall(0.292, aboveList(aspect) ?? 0.4167),
    by: aspect => onHall(0.336, (aboveList(aspect) ?? 0.4167) + 0.018),
    fits: aspect => !TALL && aboveList(aspect) !== null,
  },
  mail: { plate: 3, sign: 'sign-2', flat: 0.62, pose: 'bow', tall: 1.16, at: aspect => beside(aspect, SIDE), by: aspect => beside(aspect, SIDE + 0.02, BEHIND) },
  bug: { plate: 3, sign: 'sign-0', flat: 0.62, pose: 'hide', tall: 0.94, at: aspect => beside(aspect, 1 - SIDE), by: aspect => beside(aspect, 0.98 - SIDE, BEHIND) },
};
export const SIGNS = Object.keys(NOTES) as (keyof typeof NOTES)[];
/** まぼろしの壁の奥で、書き置きのそばに立つ幻影 */
const DEN_GHOST: Spot = { q: [0.3060, 0.5040], metre: 0.0950, near: 0.70 };
/** 岸の書き置きと、その幻影の座る所（岸の足もとからの m） */
const VIEW: Record<'at' | 'by', readonly [number, number]> = { at: TALL ? [-1.90, 0.06] : [0.08, -0.46], by: [-1.42, -0.06] };

const presses = ([...SIGNS, 'view'] as const).map(id => [id, poked(`sign-${id}`, 'read', 'praise')] as const);

const praised = new Set<MessageId>();
let shown = { id: '' as MessageId | '', since: -1e6 };
let past = { id: '' as MessageId | '', left: -1e6 };
let praisedAt = -1e6;
const seconds = () => performance.now() / 1000;

/** いま読んでいる書き置き。画面の部品には tell('note') で知らせる */
export const reading = {
  get id() { return shown.id; },
  open(id: MessageId) {
    if (shown.id === id) return reading.close();
    if (shown.id) past = { id: shown.id, left: seconds() };
    shown = { id, since: seconds() };
    praisedAt = -1e6;
    soundFX.playEgg('read');
    tell('note', id);
    keepDrawing();
  },
  close() {
    if (!shown.id) return;
    past = { id: shown.id, left: seconds() };
    shown = { id: '', since: -1e6 };
    tell('note', '');
    keepDrawing();
  },
  praise() {
    if (!shown.id || praised.has(shown.id)) return;
    praised.add(shown.id);
    praisedAt = seconds();
    soundFX.playEgg('praise');
    tell('praised', [...praised].join(' '));
    poke('praised');
  },
};

const POP = 0.42, FADE = 0.35, CHEERS = 2.4, CHEER_TALL = 1.80;
/** 帯を出している高さ（幻影の足もとからの m） */
let head = 0;

/** 書き置き 1 つ。指すと明るくなる */
export function sign(id: string, cell: string, flat: number, at: readonly [number, number], size: number, now: Moment): Sprite[] {
  const near = isPointed(`sign-${id}`) || shown.id === id, beat = 0.5 + 0.5 * Math.sin(now.clock * 1.5 + id.length * 2.1), lit = near ? 1 : 0.62 + 0.20 * beat;
  return [
    // 文字の光が、まわりの地面へにじむ
    { cell: 'shade', at: [at[0], at[1]], size: size * 1.9, squash: [1, flat * 2.2], alpha: 0.34 * lit, tint: shine(0.95, 0.56, 0.18) },
    { cell, at, size, squash: [1, flat], alpha: 0.40 + 0.60 * lit, tint: [1, 0.86, 0.52] },
    { cell, at, size, squash: [1, flat], alpha: near ? 0.95 : 0.30 * lit, tint: shine(1, 0.72, 0.34) },
  ];
}

/** 姿ごとの、幻影の明るさ。うしろ姿は暗い赤ばかりで、両手を上げた姿は、顔に光が当たっている */
const GLOW: Record<string, number> = { back: 1.9, cheer: 0.64 };
/** 書いた兔の幻影。at は足もと */
function phantom(id: MessageId, pose: string, at: readonly [number, number], size: number, alpha: number, aspect: number): Sprite[] {
  const time = seconds(), glad = id === shown.id ? time - praisedAt : 1e6, cheers = glad < CHEERS && pose !== 'back';
  const beat = glad / 0.48 % 1, hop = cheers && !calm && glad < 1.44 ? 4 * beat * (1 - beat) : 0, breath = calm ? 0 : 0.010 * Math.sin(time * 2.6);
  const rise = id === shown.id ? 1 - ramp(time - shown.since, 0, POP) : 0;
  const cell = cheers ? 'cheer' : pose, glow = GLOW[cell] ?? 1;
  const made: Sprite[] = [{
    cell, at: [at[0], at[1] + (0.17 * hop - (calm ? 0 : 0.10 * rise)) * size], size,
    squash: [1 - breath + 0.05 * (hop - 0.5) * (hop ? -1 : 0), 1 + breath + (hop ? 0.06 * (hop - 0.5) : 0)],
    bend: calm ? 0 : 0.012 * Math.sin(time * 1.7), alpha, tint: ghost(glow),
  }];
  if (glad > 1.9 || calm) return made;
  // 体力が戻った光の粒が、足もとから立ちのぼる
  for (let k = 0; k < 16; k++) {
    const u = glad / (0.8 + 0.055 * k) - 0.018 * k;
    if (u <= 0 || u >= 1) continue;
    const a = k * 2.4, wide = 0.42 * Math.sqrt(1 - u * 0.5);
    made.push({ cell: 'shade', at: [at[0] + Math.cos(a) * wide * size / aspect, at[1] + (0.05 + 1.5 * u) * size], size: size * 0.11 * (1 - 0.6 * u), squash: [1, 2.6], alpha: Math.sin(Math.PI * u), tint: shine(1, 0.80, 0.36) });
  }
  return made;
}

/** 場面の plate にある書き置きと、読んでいる間の幻影 */
export function noteCast(framing: Framing, now: Moment): Sprite[] {
  for (const [id, press] of presses) if (press()) reading.open(id);
  const time = seconds(), made: Sprite[] = [], ghosts: Sprite[] = [];
  const cast = (id: MessageId, pose: string, at: readonly [number, number], size: number) => {
    if (shown.id === id) ghosts.push(...phantom(id, pose, at, size, calm ? 1 : ramp(time - shown.since, 0.05, POP), now.aspect));
    else if (past.id === id && time - past.left < FADE && !calm) ghosts.push(...phantom(id, pose, at, size, 1 - (time - past.left) / FADE, now.aspect));
  };
  for (const id of SIGNS) {
    const note = NOTES[id];
    if (note.plate !== framing.plate) continue;
    if (note.fits) {
      const fits = note.fits(now.aspect);
      tell(`sign-${id}`, fits ? 'on' : '');
      if (!fits) continue;
    }
    const { at, size } = stand(framing, note.at(now.aspect)), by = stand(framing, note.by(now.aspect));
    made.push(...sign(id, note.sign, note.flat, at, size, now));
    cast(id, note.pose, by.at, by.size);
  }
  if (framing.plate === 4) {
    const at = onBank(framing, now.aspect, ...VIEW.at), by = onBank(framing, now.aspect, ...VIEW.by);
    made.push(...sign('view', 'sign-1', 0.50, at.at, at.size, now));
    cast('view', 'back', by.at, by.size);
  }
  if (framing.plate === 2) {
    const { at, size } = stand(framing, DEN_GHOST);
    cast('gone', 'bow', at, size);
  }
  if (shown.id || time - past.left < FADE || SIGNS.some(id => isPointed(`sign-${id}`))) keepDrawing();
  return [...made, ...ghosts];
}
/** 書き置きと、読んでいる幻影の頭の上（画面の割合。左上が 0） */
export function notePins(framing: Framing, now: Moment): Record<string, readonly [number, number]> {
  const pins: Record<string, readonly [number, number]> = {};
  // 喜んで跳ねている間は、耳のぶんだけ、帯も上がる
  const lift = seconds() - praisedAt < CHEERS && shown.id !== 'view' ? CHEER_TALL : 0;
  const crown = ({ at, size }: { at: readonly [number, number]; size: number }, tall: number) => {
    head += (Math.max(tall, lift) - head) * (calm || Math.abs(tall - head) > 0.9 ? 1 : 0.18);
    return [at[0], 1 - at[1] - size * head] as const;
  };
  for (const id of SIGNS) {
    const note = NOTES[id];
    if (note.plate !== framing.plate) continue;
    const { at } = stand(framing, note.at(now.aspect));
    pins[`sign-${id}`] = [at[0], 1 - at[1]];
    if (shown.id === id) pins.ghost = crown(stand(framing, note.by(now.aspect)), note.tall);
  }
  if (framing.plate === 4) {
    const { at } = onBank(framing, now.aspect, ...VIEW.at);
    pins['sign-view'] = [at[0], 1 - at[1]];
    if (shown.id === 'view') pins.ghost = crown(onBank(framing, now.aspect, ...VIEW.by), 1.30);
  }
  if (framing.plate === 2 && shown.id === 'gone') pins.ghost = crown(stand(framing, DEN_GHOST), 1.16);
  return pins;
}
