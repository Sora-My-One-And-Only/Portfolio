/** うしろの紙の井戸の、形と色の組。0 黒い星・1 白い大きな割れ目・2 赤い太陽・3 白い枠・4 黒い輪 */
export type Kind = 0 | 1 | 2 | 3 | 4;

/** 作品の章の舞台。画面の部品が替え、景色（lib/scene/persona-well）が読む */
export const stage = {
  /** いまの舞台と、その下から開いてくる次の舞台 */
  from: 0 as Kind, to: 0 as Kind,
  /** 開き始めた時刻（ミリ秒）と、開き始める所（画面の割合、左上が 0） */
  since: -1e9, x: 0.34, y: 0.45,
  turn(to: Kind, x: number, y: number, late = 0) { this.from = this.to; this.to = to; this.since = performance.now() + late; this.x = x; this.y = y; },
};
