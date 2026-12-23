import {
  exchangeAccessCodeForAuthTokens,
  exchangeNpssoForAccessCode,
  getUserPlayedGames,
  getUserTitles,
  getUserTrophiesForSpecificTitle,
} from 'psn-api';
import { normalizeTitle as normalize } from '../../src/lib/playlog/rules.mjs';
import { mapLimit, publicId, roundHours } from './sync-utils.mjs';

/** "PT228H56M33S" → 228.9（時間、小数のまま） */
function isoDurationToHours(value) {
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(value ?? '');
  if (!m) return undefined;
  const minutes = Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0) + Number(m[3] ?? 0) / 60;
  return minutes / 60;
}

/** PSN の「遊んだゲーム」をページ送りで全件取得する */
async function fetchAllPlayedGames(auth) {
  const all = [];
  let offset = 0;
  for (let page = 0; page < 50; page++) {
    const res = await getUserPlayedGames(auth, 'me', {
      limit: 200,
      offset,
      categories: 'ps4_game,ps5_native_game',
    });
    all.push(...(res.titles ?? []));
    if (!res.nextOffset || !res.titles?.length) break;
    offset = res.nextOffset;
  }
  return all;
}

const CATEGORY_DEVICE = { ps4_game: 'PS4', ps5_native_game: 'PS5' };

export async function syncPlayStation(npsso, maxGames) {
  if (!npsso) return null;

  const accessCode = await exchangeNpssoForAccessCode(npsso);
  const auth = await exchangeAccessCodeForAuthTokens(accessCode);

  const { trophyTitles } = await getUserTitles(auth, 'me', { limit: 800 });
  const played = await fetchAllPlayedGames(auth);

  // トロフィーリストを名前で引けるようにする（PS4 版と PS5 版など同名なら、多く取った方）
  const earnedCount = (t) =>
    t.earnedTrophies.platinum + t.earnedTrophies.gold + t.earnedTrophies.silver + t.earnedTrophies.bronze;
  const trophyByName = new Map();
  for (const t of trophyTitles.filter((x) => !x.hiddenFlag)) {
    const k = normalize(t.trophyTitleName);
    const prev = trophyByName.get(k);
    if (!prev || earnedCount(t) > earnedCount(prev)) trophyByName.set(k, t);
  }

  // 遊んだゲームを作品（concept）単位にまとめる。PS4 版と PS5 版のプレイ時間は合算する
  const games = new Map();
  for (const p of played) {
    const names = [p.localizedName, p.name, p.concept?.name].filter(Boolean);
    const key = p.concept?.id ? `c${p.concept.id}` : normalize(names[0]);
    const g = games.get(key) ?? {
      title: names[0],
      names: new Set(),
      hours: 0,
      devices: new Set(),
      titleIds: new Set(),
      image: p.localizedImageUrl || p.imageUrl,
    };
    names.forEach((n) => g.names.add(normalize(n)));
    if (p.titleId) g.titleIds.add(p.titleId);
    g.hours += isoDurationToHours(p.playDuration) ?? 0;
    if (CATEGORY_DEVICE[p.category]) g.devices.add(CATEGORY_DEVICE[p.category]);
    games.set(key, g);
  }

  // ゲームの titleId（CUSA… / PPSA…）からトロフィーリストを引く（1 回 5 件まで）。
  // 名前は 2 つのリストで微妙に違う（™ の有無、版の名前など）ため、ID で結びつける
  const trophyById = new Map(trophyTitles.map((t) => [t.npCommunicationId, t]));
  const trophyIdsByTitleId = new Map();
  const allTitleIds = [...new Set([...games.values()].flatMap((g) => [...g.titleIds]))];
  const batches = [];
  for (let i = 0; i < allTitleIds.length; i += 5) batches.push(allTitleIds.slice(i, i + 5));
  await mapLimit(batches, 3, async (ids) => {
    try {
      const res = await getUserTrophiesForSpecificTitle(auth, 'me', { npTitleIds: ids.join(',') });
      for (const t of res.titles ?? []) {
        trophyIdsByTitleId.set(t.npTitleId, (t.trophyTitles ?? []).map((x) => x.npCommunicationId));
      }
    } catch {
      // 見つからない ID があっても、名前での照合に任せる
    }
  });

  // 遊んだゲームにトロフィー情報を結びつける（ID で見つからなければ名前で）
  const usedTrophyTitles = new Set();
  const entries = [...games.values()].map((g) => {
    const byId = [...g.titleIds]
      .flatMap((id) => trophyIdsByTitleId.get(id) ?? [])
      .map((npId) => trophyById.get(npId))
      .filter((t) => t && !t.hiddenFlag)
      .sort((a, b) => earnedCount(b) - earnedCount(a))[0];
    const trophy = byId ?? [...g.names].map((n) => trophyByName.get(n)).find(Boolean);
    if (trophy) usedTrophyTitles.add(trophy);
    return { title: trophy?.trophyTitleName ?? g.title, hours: g.hours, devices: [...g.devices], image: trophy?.trophyTitleIconUrl ?? g.image, trophy };
  });

  // プレイ時間の記録がない機種（PS Vita など）のトロフィーリストも載せる
  const usedIds = new Set([...usedTrophyTitles].map((t) => t.npCommunicationId));
  for (const t of trophyByName.values()) {
    if (usedIds.has(t.npCommunicationId)) continue;
    // 同名の別機種版がすでに使われていれば載せない
    if ([...usedTrophyTitles].some((u) => normalize(u.trophyTitleName) === normalize(t.trophyTitleName))) continue;
    entries.push({ title: t.trophyTitleName, hours: undefined, devices: [], image: t.trophyTitleIconUrl, trophy: t });
  }

  // 遊んだ記録のあるゲームはすべて残す（トロフィーなし・短時間も含む）。表示の絞り込みはサイト側で行う
  const list = entries
    .sort(
      (a, b) =>
        (b.hours ?? -1) - (a.hours ?? -1) ||
        Date.parse(b.trophy?.lastUpdatedDateTime ?? 0) - Date.parse(a.trophy?.lastUpdatedDateTime ?? 0)
    )
    .slice(0, maxGames);

  return mapLimit(list, 3, async ({ title, hours, devices, image, trophy }) => {
    const record = {
      id: publicId('ps', title),
      title,
      platform: 'playstation',
      device: (trophy ? trophy.trophyTitlePlatform.split(',') : devices).join(' / ') || undefined,
      image,
    };
    if (hours !== undefined) record.hours = roundHours(hours);
    if (!trophy) return record;

    const earned = trophy.earnedTrophies;
    const defined = trophy.definedTrophies;
    const sum = (c) => c.platinum + c.gold + c.silver + c.bronze;
    record.achievements = { unlocked: sum(earned), total: sum(defined) };
    record.trophies = {
      platinum: earned.platinum,
      gold: earned.gold,
      silver: earned.silver,
      bronze: earned.bronze,
    };
    record.trophyTotals = {
      platinum: defined.platinum,
      gold: defined.gold,
      silver: defined.silver,
      bronze: defined.bronze,
    };

    return record;
  });
}
