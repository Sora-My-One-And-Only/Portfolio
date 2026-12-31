/** 島の時計。ふだんは、訪問者の、いまの時刻と日付。広場の時計を押すと、島だけが、先へ飛ぶ */
const HOUR = 3_600_000, DAY = 24 * HOUR, /** 時計を押すたびに、次に着く時刻：朝・昼・夕方・夜 */ STOPS = [8, 13, 17.6, 21.5], /** 早送りの長さ（ミリ秒） */ RUN = 2600;
let drift = 0, from = 0, start = -1;
const heard = new Set<() => void>();
/** 島の、いまの日時 */
export const islandDate = () => new Date(Date.now() + drift);
export const watchClock = (react: () => void) => { heard.add(react); return () => { heard.delete(react); }; };
const hourOf = (date: Date) => date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
/** 1 年のうちの、何日目か（0〜366） */
const dayOf = (date: Date) => (date.getTime() - new Date(date.getFullYear(), 0, 1).getTime()) / DAY;
/** 絵のための時刻と日付。先へ飛ぶ間は、間の空と季節を、ひと続きに見せる */
export interface Moment { hour: number; day: number }
export function moment(): Moment {
  const date = islandDate(), hour = hourOf(date), day = dayOf(date); if (start < 0) return { hour, day };
  const t = (performance.now() - start) / RUN; if (t >= 1) { start = -1; return { hour, day }; }
  const k = t * t * (3 - 2 * t), was = new Date(Date.now() + from), [h, d] = [hourOf(was), dayOf(was)], [turn, year] = [(hour - h + 24) % 24, (day - d + 366) % 366];
  return { hour: (h + turn * k) % 24, day: (d + (year > 1 ? year * k : 0)) % 366 };
}
/** 先へ飛ばす。夜のつぎは、次の季節の朝 */
export function skip() {
  if (start >= 0 && performance.now() - start < RUN) return;
  const date = islandDate(), hour = hourOf(date), next = STOPS.find(stop => stop > hour + 0.4), to = new Date(date);
  if (next === undefined) to.setMonth(date.getMonth() + 3, Math.min(20, date.getDate()));
  to.setHours(Math.floor(next ?? STOPS[0]), ((next ?? STOPS[0]) % 1) * 60, 0, 0); from = drift; drift += to.getTime() - date.getTime(); start = performance.now(); heard.forEach(react => react());
}
/** 早送りの途中か */
export const hurrying = () => start >= 0 && performance.now() - start < RUN;
