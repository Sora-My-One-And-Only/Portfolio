import type { VendorMood } from '../../content/world-words/cyber';

/** 2077 の彩蛋：おしゃべりな自動販売機の顔。黒いガラスの中の、点の光で描く（点の数は、画面の縦横の比に合わせてある） */
export interface FaceState {
  mood: VendorMood | 'plain';
  /** 口の開き（0〜2）。話している間だけ動かす */
  mouth: number;
  /** 目線（-1〜1）。マウスのほうを見る */
  gaze: readonly [number, number];
  blink: boolean;
  /** 涙のこぼれ具合を進める数 */
  tick: number;
}
const COLS = 40, ROWS = 19;
const LIT = '#63f3ff', PINK = '#ff5b98', TEAR = '#4f9dff', OFF = 'rgba(126, 220, 232, 0.075)';

/** 点の 1 つに、どの色を付けるか */
function dot(x: number, y: number, { mood, mouth, gaze, blink, tick }: FaceState) {
  const right = x > COLS / 2 - 0.5, eye = right ? 28 : 11;
  const [ex, ey] = [x - eye, y - 7];
  const arc = (up: boolean) => Math.abs(ex) <= 4 && Math.round((up ? 1 : -1) * (Math.abs(ex) * 0.8 - 2.2)) === ey;
  const glad = mood === 'smile' || (mood === 'wink' && right);
  if (blink ? ey === 0 && Math.abs(ex) <= 4 : glad ? arc(true) || (Math.abs(ex) < 4 && Math.round(Math.abs(ex) * 0.8 - 1.2) === ey) : mood === 'cry' ? arc(false) : false) return LIT;
  if (!blink && !glad && mood !== 'cry') {
    const [px, py] = [ex - Math.round(gaze[0] * 3), ey - Math.round(gaze[1] * 2) - (mood === 'shy' ? 1 : 0)];
    // 目の玉は、左上の光だけ抜く
    if ((px / 3.7) ** 2 + (py / 4.6) ** 2 < 1 && !(px >= -2 && px <= -1 && py >= -3 && py <= -2)) return LIT;
  }
  if (mood === 'cry' && Math.abs(ex) === 3 && ey > 2 && (ey + tick * 2 + (right ? 3 : 0)) % 6 < 2) return TEAR;
  // 頬の赤み
  if (mood !== 'plain' && mood !== 'cry' && y >= 12 && y <= 14 && [5, 7, 9, 30, 32, 34].includes(x + (y - 12))) return PINK;
  // 口：ふだんは小さな ω、話している間は、丸く開く
  const [mx, my] = [Math.abs(x - COLS / 2 + 0.5), y - 13];
  if (mouth ? (mx / (2.4 + mouth * 0.5)) ** 2 + ((my - 0.5) / (0.9 + mouth)) ** 2 < 1 : (my === 0 && (mx < 1 || (mx > 3 && mx < 4))) || (my === 1 && mx > 1 && mx < 3)) return LIT;
  return OFF;
}

export function drawFace(canvas: HTMLCanvasElement, state: FaceState) {
  const pen = canvas.getContext('2d')!, step = Math.min(canvas.width / COLS, canvas.height / ROWS);
  const [left, top] = [(canvas.width - step * COLS) / 2, (canvas.height - step * ROWS) / 2];
  pen.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const colour = dot(x, y, state), at = [left + (x + 0.5) * step, top + (y + 0.5) * step] as const;
      pen.fillStyle = colour;
      const round = (r: number, alpha: number) => { pen.globalAlpha = alpha; pen.beginPath(); pen.arc(...at, r * step, 0, 7); pen.fill(); };
      // 光っている点は、まわりへ少しにじませる
      if (colour !== OFF) round(1.05, 0.2);
      round(0.42, 1);
    }
  }
  pen.globalAlpha = 1;
}
