/**
 * 表紙の宇宙（MultiverseBackdrop）が 1 コマ描き終えるたびに、道のりの画面へ渡す口。
 * WebGL の画布は、描いた直後にしか中身を読めないので、読む側の都合ではなく、描いた側から渡す。
 * held の間は、宇宙を止めておく（銀河を外から見ている間は隠れているため。cover/starmap）。動かし直すときは、held を下ろして wake を呼ぶ。
 */
export const sky: { tap: ((canvas: HTMLCanvasElement) => void) | null; held: boolean; wake: (() => void) | null } = { tap: null, held: false, wake: null };
