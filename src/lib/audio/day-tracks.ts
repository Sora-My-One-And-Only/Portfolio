/** 1 日の時間帯。表紙のうさぎのあいさつ（content/omote/talk.ts）と、朝と昼の境をそろえる */
export type DayPart = 'morning' | 'day' | 'evening' | 'night';

export interface DayTrack {
  /** public/audio/omote/ のファイル名 */
  name: string;
  /** 繰り返す範囲（秒）。前後に 1 秒ずつ、つながった先の音が入っていて、mp3 の端の無音が鳴らない */
  from: number;
  to: number;
}

/**
 * 明かりがある間の曲。どれも Gemini の Lyria で作り、同じ所へ戻る小節を選んで、継ぎ目なく繰り返せるようにした。
 * 朝はギターとチェレスタ、昼はオルゴールだけ、夕方はエレピとやわらかいドラム、夜は間の多いピアノ。
 * どれにもオルゴールの音を残し、おかしくなったときに、同じ場所の曲だとわかるようにする。
 */
export const DAY_TRACKS: Record<DayPart, DayTrack> = {
  morning: { name: 'morning', from: 1, to: 69.57144 },
  day: { name: 'daylight', from: 1, to: 76.77552 },
  evening: { name: 'evening', from: 1, to: 52.8919 },
  night: { name: 'night', from: 1, to: 65 },
};

/**
 * 電球が割れたあとだけの曲。オルゴールだけの、調子の外れた短い子守唄。Lyria で作った 1 曲から、ほかの楽器が入らない所だけをつないだ。
 * 最後はぜんまいが切れるように遅くなって止まり、8 秒ほど何も鳴らないまま、ひとりでにまた鳴り始める（1 周 60 秒）。
 */
export const DARK_TRACK: DayTrack = { name: 'dark', from: 1, to: 61 };

/** 訪問者の時計の「時」から、時間帯を決める */
export function dayPartAt(hour: number): DayPart {
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 17) return 'day';
  return hour >= 17 && hour < 22 ? 'evening' : 'night';
}
