/** 自分で決めた、16 の文字と 4 つの印。10×10（印は 100×100）の升に、線だけで書く。紙の上の魔法陣（arcane-circle.ts）と、章の中の小さな陣（arcane-notes.ts）が、同じ字を使う */
export const RUNES = [
  'M0-5V5M-3.2-2.4L0 1L3.2-2.4', 'M-3.2-3.6L3.2 4.6M3.2-3.6L-3.2 4.6M0-5V-3.6', 'M-3-4.6H3L-3 4.6H3Z', 'M0-1V5M0-1L3.4-5M0-1L-3.4-5M-2 2.4H2',
  'M-2 5V-5L2.8-2.2L-2 .6L3 5', 'M0-5L3.6 0L0 5L-3.6 0ZM0-1.6V1.6', 'M2.2-5L-2.4-.8L2.4 .8L-2.2 5', 'M-3.2-5Q-3.2 .4 0 .4Q3.2 .4 3.2-5M0 .4V5M-2.2 3H2.2',
  'M-3 5V-2L0-5L3-2V5M-3 1H3', 'M0-5V5M-3-1.6L3-4.2M-3 2.6L3 0', 'M-2.6-5V5M2.6-5V5M-2.6-1L2.6 1.6', 'M-3-5L0-1.4L3-5M0-1.4V5M-2.6 1.6L0 4L2.6 1.6',
  'M-2.8-3.4Q0-6 2.8-3.4Q0 0 2.8 3.4Q0 6-2.8 3.4M-3.4 0H.4', 'M-3 5L0-5L3 5M-1.6 1.4H1.6M0-5V-2.6', 'M-3.2-4.6H3.2M0-4.6V5M-3 .6Q0-2.6 3 .6', 'M-2.4 5V-1.4L2.4-5V1.6L-2.4 5M-2.4-1.4L2.4 1.6',
] as const;

/** 火・水・雷・風の印（100×100、真ん中が 0） */
export const EMBLEMS = [
  // 炎：渦を巻いて立ちのぼる舌と、芯のしずく
  'M2 46C-22 46-36 30-34 10C-33-4-25-13-21-24C-14-17-12-11-13-3C-6-14-4-30 6-47C8-30 27-20 33 0C40 24 24 46 2 46ZM3 46C-9 46-16 36-13 25C-11 16-2 13 1 1C9 10 19 17 18 29C17 40 11 46 3 46ZM-34-4C-41-10-43-17-41-26M33-8C39-13 41-20 40-29',
  // 水：しずくと、2 つの波
  'M0-46C10-28 28-13 28 9A28 28 0 0 1-28 9C-28-13-10-28 0-46ZM-15 9A15 15 0 0 0 5 23M-46 22C-39 14-34 14-28 21M28 21C34 14 39 14 46 22M-44 38C-34 29-24 29-14 38C-5 46 5 46 14 38C24 29 34 29 44 38',
  // 雷：四方に伸びる星を、稲妻が貫く
  'M8-48L-17 5L-1 3L-9 48L19-9L2-6ZM-24-24L-41-41M24 24L41 41M27-27L41-41M-27 27L-41 41M-24-7L-46 0L-20 8M24-9L46 0L23 7',
  // 風：3 枚の羽が、同じ向きに回る
  'M0 0C-4-16 6-34 24-40C40-44 48-28 36-22C28-18 22-26 28-31M0 0C16-6 34 4 40 22C44 38 28 46 22 34C18 26 26 20 31 26M0 0C-14 10-34 8-45-8C-54-22-40-34-31-24C-25-16-32-9-38-14',
] as const;

export type Trace = [number, number][];

const kept = new Map<string, Trace[]>();
/** 書いた線を、点の列に直す。detail は、曲がった所の細かさ（点と点の間） */
export function trace(path: string, detail: number): Trace[] {
  const key = `${detail}|${path}`, before = kept.get(key);
  if (before) return before;
  const lines = path.split(/(?=M)/).map(part => {
    const pen = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pen.setAttribute('d', part);
    const long = pen.getTotalLength();
    // まっすぐな線は、曲がり角だけで足りる
    if (!/[CQA]/i.test(part)) return corners(part);
    const count = Math.max(2, Math.ceil(long / detail));
    return Array.from({ length: count + 1 }, (_, i) => { const { x, y } = pen.getPointAtLength(long * i / count); return [x, y] as [number, number]; });
  });
  kept.set(key, lines);
  return lines;
}

/** M・L・H・V・Z だけで書いた線の、曲がり角 */
function corners(part: string): Trace {
  const out: Trace = [];
  for (const [, kind, rest] of part.matchAll(/([MLHVZ])([^MLHVZ]*)/g)) {
    const n = (rest.match(/-?\d*\.?\d+/g) ?? []).map(Number), last = out.at(-1) ?? [0, 0];
    if (kind === 'H') out.push([n[0], last[1]]);
    else if (kind === 'V') out.push([last[0], n[0]]);
    else if (kind === 'Z') out.push([...out[0]]);
    else for (let i = 0; i < n.length; i += 2) out.push([n[i], n[i + 1]]);
  }
  return out;
}
