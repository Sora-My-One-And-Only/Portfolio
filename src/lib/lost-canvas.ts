/** 描けなくなった画布を作り直すまでの間（ミリ秒）。少しずつ延ばし、続けてこれだけ失敗したら、あきらめる */
export const RETRY_MS = [500, 2500, 8000];
/** これだけ続けて描けたら、失敗の数を忘れる */
export const STEADY_MS = 20_000;

/**
 * 端末が描く機能を取り上げると（スリープから戻ったとき・ドライバーの再起動など）、Chrome は、その画布を真っ白に塗る。
 * 暗い画面が急に光って見えるので、その瞬間に隠す。どの画面の画布にも効くよう、いちばん外で受ける。
 * 作り直すのは、それぞれの部品の役目（SceneBackdrop・useStarMap・lib/ident/keeper.js など）
 */
export function hideLostCanvases() {
  const show = (visible: boolean) => ({ target }: Event) => { if (target instanceof HTMLCanvasElement) target.style.visibility = visible ? '' : 'hidden'; };
  document.addEventListener('webglcontextlost', show(false), true);
  document.addEventListener('webglcontextrestored', show(true), true);
}
