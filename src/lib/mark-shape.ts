/** 工作室のマーク（120 × 120）の形。SVG（components/common/StudioMark）と、画布に描く故障（lib/rabbit-fx/）が、同じ値を使う */
export const MARK = 120;
export const HEXAGON = [[60, 7], [107, 33.5], [107, 86.5], [60, 113], [13, 86.5], [13, 33.5]] as const;
/** 頭のてっぺんから長く垂れた耳（左。右は左右を返す） */
export const EAR = 'M52 43 C48 29 34 27 28 37 C22 47 22 70 26 88 C28 95 35.5 96 37 89 C38 78 38.5 64 45 54 C48 50 50 46.5 52 43 Z';
export const HEAD = { x: 60, y: 62, rx: 22, ry: 20 } as const;
/** ボタンの目（輪と、× の縫い目）。左、右の順 */
export const EYES = [{ x: 50.5, y: 60 }, { x: 69.5, y: 60 }] as const;
export const EYE_RADIUS = 5.6;
/** × の縫い目の、真ん中から腕の先までの縦・横 */
export const STITCH = 2.8;
/** 左目に隠れた S。目の真ん中を (0, 0) とする（表版の RabbitEye と、故障の間の画布） */
export const EYE_LETTER = 'M2.1 -2 C1.4 -3.4 -1.7 -3.4 -1.9 -1.7 C-2.2 0.1 2.2 -0.3 2 1.8 C1.9 3.5 -1.4 3.5 -2.2 1.9';
/** 首のリボン（輪 2 つと結び目） */
export const BOW = [[[60, 87], [46.5, 80.5], [46.5, 93.5]], [[60, 87], [73.5, 80.5], [73.5, 93.5]]] as const;
export const KNOT = { x: 60, y: 87, r: 3.6 } as const;
/** 線の太さ：枠・頭と耳のすき間・目とリボン */
export const [FRAME_LINE, GAP_LINE, THIN_LINE] = [3.2, 3, 2.2];
