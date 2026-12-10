/**
 * public/ に置いたファイルの URL。サイトをサブフォルダに置いても読めるよう、ベース URL を付ける。
 * 外部の URL（http(s)://〜）はそのまま返す。
 */
export const assetUrl = (path: string) =>
  /^https?:\/\//.test(path) ? path : `${import.meta.env.BASE_URL}${path}`;
