/**
 * 公開したもののベースは相対（./）。裏のスレッド（Worker）では、ページではなくスクリプトの置き場所（assets/）から数えられて、
 * 絵が 1 枚も届かないので、1 つ上から書き直す。開発中のベースは / なので、公開したものでだけ外れる
 */
const base = () => typeof document === 'undefined' && typeof self !== 'undefined' && import.meta.env.BASE_URL.startsWith('.')
  ? new URL('../', self.location.href).href
  : import.meta.env.BASE_URL;

/**
 * public/ に置いたファイルの URL。サイトをサブフォルダに置いても読めるよう、ベース URL を付ける。
 * 外部の URL（http(s)://〜）はそのまま返す。
 */
export const assetUrl = (path: string) =>
  /^https?:\/\//.test(path) ? path : `${base()}${path}`;
