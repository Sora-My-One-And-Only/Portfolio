/**
 * 日本語の題名を、言葉の切れ目で折り返すとき（styles/world.css の word-break: auto-phrase）、
 * ブラウザーは「は、なぜ」を「は、な／ぜ」と読みちがえる。「なぜ」の前では折り返せて、途中では切れないように、目に見えない印を挟む
 */
export const phrase = (text: string) => text.replaceAll('なぜ', '\u200bな\u2060ぜ');
