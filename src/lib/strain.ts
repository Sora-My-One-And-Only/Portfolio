/** これより長いコマは、描くのが重いのか、一度きりのつかえなのか、1 コマだけでは見分けがつかない（ミリ秒） */
const LONG_MS = 99;

/**
 * 重い端末では、景色の画素を減らす。返した関数に、前のコマからの間（ミリ秒）を毎コマ渡すと、いまの画素の割合を返す（はじめは 1。減るだけで、戻らない）。
 * heavy は、重いと見なす間。streak は、重いコマがいくつ続いたら減らすか。step は、1 段ごとに掛ける割合。lowest は、減らしすぎないための下限。
 * 長いコマは、3 つ続いたら、それがその端末の速さなので数える（数えないと、いちばん重い端末ほど、細かいまま、かくかくし続ける）。
 * 続かないものは、絵の用意か、別のタブから戻ったところなので、数えない
 */
export function strain(heavy: number, streak: number, step: number, lowest: number) {
  let [slow, long, share] = [0, 0, 1];
  return (gap: number) => {
    long = gap < LONG_MS ? 0 : long + 1;
    if (long === 1 || long === 2) return share;
    // 2 段減らしても、まだ足りないほど遅い端末では、3 倍に数えて、2 段まとめて減らす（ほかと同じ数だけ待つと、落ち着くまでが長すぎる）。
    // 画素の数は、割合の 2 乗で減るので、2 段で step の 4 乗になる
    const far = gap * step ** 4 > heavy;
    slow = gap > heavy ? slow + (far ? 3 : 1) : Math.max(0, slow - 0.6);
    if (slow > streak) {
      share = Math.max(lowest, share * step ** (far ? 2 : 1));
      // 減らした効き目が出るまで、しばらく様子を見る
      slow = -30;
    }
    return share;
  };
}
