import { read, write } from './reader-storage';

/**
 * うさぎが気づく、訪問者の手元のこと。どれもブラウザが教えてくれる範囲で、この端末の中だけで使い、どこにも送らない。
 */
const LAST = 'omote-last';

/** 前にいなくなってから経った時間。初めてなら null */
export interface Absence { unit: 'minutes' | 'hours' | 'days'; count: number }
export function readAbsence(now = Date.now()): Absence | null {
  const last = Number(read(LAST));
  // 時計が戻された端末では、分からないものとする。
  if (!last || now < last) return null;
  const minutes = Math.floor((now - last) / 60_000);
  const hours = Math.floor(minutes / 60);
  if (hours < 1) return { unit: 'minutes', count: minutes };
  return hours < 24 ? { unit: 'hours', count: hours } : { unit: 'days', count: Math.floor(hours / 24) };
}
export const saveLastVisit = (now = Date.now()) => write(LAST, String(now));

/** 分からないときは空。Edge や Opera も Chrome を名乗るので、先に見分ける */
export function browserName(agent: string) {
  const names = [[/Edg\//, 'Edge'], [/OPR\//, 'Opera'], [/Firefox\/|FxiOS/, 'Firefox'], [/Chrome\/|CriOS/, 'Chrome'], [/Safari\//, 'Safari']] as const;
  return names.find(([pattern]) => pattern.test(agent))?.[1] ?? '';
}

/** 電池の残り（%）。充電中か、教えてくれないブラウザでは null */
export async function batteryLeft() {
  try {
    const { getBattery } = navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean }> };
    const battery = await getBattery?.call(navigator);
    return battery && !battery.charging ? Math.round(battery.level * 100) : null;
  } catch {
    return null;
  }
}

/** 画面の点の数を、実際の長さ（m）に直す。CSS の 96px が 1 インチ */
export const metersOf = (pixels: number) => Math.floor((pixels / 96) * 0.0254);
