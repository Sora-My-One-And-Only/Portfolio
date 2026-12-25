import { MathUtils, Vector3, type Object3D, type PerspectiveCamera, type Vector3Tuple } from 'three';

/** 世界の中を指す印を、画面の端からこれだけ離しておく（px） */
const PIN_EDGE = 44;
/** 画面に貼った板が、薄れ始める近さと、消える近さ（m） */
const NEAR = [0.5, 1.5];

/** 世界の中の、平らな板。左上・右上・左下の角。動く板なら、いまの角を返す関数（onto で作る） */
export type Board = [Vector3Tuple, Vector3Tuple, Vector3Tuple];
export type Sheet = Board | (() => Board);

/** 動く物の表面（その物の座標で、真ん中が原点、正面が +z）に貼る、幅 w・高さ h（m）の板 */
export function onto(one: Object3D, w: number, h: number, [x, y, z]: Vector3Tuple = [0, 0, 0]): Sheet {
  const spots = [[-w / 2, h / 2], [w / 2, h / 2], [-w / 2, -h / 2]].map(([u, v]) => new Vector3(x + u, y + v, z));
  return () => { one.updateWorldMatrix(true, false); return spots.map(spot => spot.clone().applyMatrix4(one.matrixWorld).toArray()) as unknown as Board; };
}

/** 左上・右上・右下・左下 */
export function corners(sheet: Sheet): Vector3Tuple[] {
  const [a, b, d] = typeof sheet === 'function' ? sheet() : sheet;
  return [a, b, [b[0] + d[0] - a[0], b[1] + d[1] - a[1], b[2] + d[2] - a[2]], d];
}

/** 幅 w・高さ h の要素の四隅を、画面の 4 点（左上から時計回り）へ運ぶ matrix3d */
export function plank(w: number, h: number, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]: number[][]) {
  const [ax, ay, bx, by] = [x1 - x2, y1 - y2, x3 - x2, y3 - y2];
  const [sx, sy, whole] = [x0 - x1 + x2 - x3, y0 - y1 + y2 - y3, ax * by - bx * ay];
  const [g, k] = [(sx * by - bx * sy) / whole, (ax * sy - sx * ay) / whole];
  const cells = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${cells.map(v => +v.toPrecision(7)).join(',')})`;
}

/** 画面の印と板を、世界の中の物に合わせるもの。カメラを動かすたびに呼ぶ */
export function fasten(canvas: HTMLCanvasElement, camera: PerspectiveCamera) {
  const spot = new Vector3();
  const flat = ([x, y, z]: Vector3Tuple) => { spot.set(x, y, z).project(camera); return [(spot.x + 1) / 2 * canvas.clientWidth, (1 - spot.y) / 2 * canvas.clientHeight]; };
  /** 世界の中の場所を、画面の印に渡す（広い画面の CSS だけが、translate に使う）。歩いて通りすぎた印も、押せなくならないよう、画面の端で止める */
  function pin(pins: Record<string, Vector3Tuple>) {
    for (const one of document.querySelectorAll<HTMLElement>('[data-pin]')) {
      const at = pins[one.dataset.pin!];
      if (!at) continue;
      const [x, y] = flat(at);
      const edge = [MathUtils.clamp(x, PIN_EDGE, canvas.clientWidth - one.offsetWidth), MathUtils.clamp(y, PIN_EDGE, canvas.clientHeight * 0.86)];
      one.style.setProperty('--pin', edge.map(v => `${v.toFixed(1)}px`).join(' '));
    }
  }
  /** 世界の中の板に、画面の要素をぴったり重ねる変形を渡す（広い画面の CSS だけが、transform に使う） */
  function lay(sheets: Record<string, Sheet>) {
    for (const one of document.querySelectorAll<HTMLElement>('[data-sheet]')) {
      const sheet = sheets[one.dataset.sheet!];
      if (!sheet || !one.offsetWidth) continue;
      const at = corners(sheet);
      // 目の前まで来た板と、うしろへ回った板は、薄れて消える（角が目のうしろへ回ると、形を計算できないため）
      const near = Math.min(...at.map(([x, y, z]) => -spot.set(x, y, z).applyMatrix4(camera.matrixWorldInverse).z));
      one.style.setProperty('--near', MathUtils.smoothstep(near, NEAR[0], NEAR[1]).toFixed(3));
      if (near > NEAR[0]) one.style.setProperty('--sheet', plank(one.offsetWidth, one.offsetHeight, at.map(flat)));
    }
  }
  return { pin, lay };
}
