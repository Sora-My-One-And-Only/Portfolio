import { createHash } from 'node:crypto';

/** 公開データに載せる ID。プラットフォーム内部の ID（Steam appid・PSN npCommunicationId）は出さない */
export const publicId = (platform, title) =>
  `${platform}-${createHash('sha256').update(`${platform}:${title}`).digest('hex').slice(0, 10)}`;

/** 0.1 時間単位に丸める */
export const roundHours = (h) => Math.round(h * 10) / 10;

/** 並列数を絞って順番に処理する */
export async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return results;
}
