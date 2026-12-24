/**
 * 連絡先の「メールを送る」を何度も押す人に、うさぎが代わりに書いてくれる（hooks/useOtherHand.ts）。
 * 時刻は、どれも最後に押してからのミリ秒。
 */

/** この回数ごとに、書き始める。それまでは、ふつうにメールが開く */
export const OFFERS_AT = 3;
/** 「書いてあげる」と言う → 笑う → 書き始める */
export const OFFER_MS = 700;
export const LAUGH_MS = 4900;
export const WRITE_MS = 5800;
/** 書き終えたものを、見せておく長さ */
export const KEEP_MS = 7000;
