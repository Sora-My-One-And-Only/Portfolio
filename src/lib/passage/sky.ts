/**
 * 表紙の宇宙（MultiverseBackdrop）が 1 コマ描き終えるたびに、道のりの画面へ渡す口。
 * WebGL の画布は、描いた直後にしか中身を読めないので、読む側の都合ではなく、描いた側から渡す。
 */
export const sky: { tap: ((canvas: HTMLCanvasElement) => void) | null } = { tap: null };
