import { director } from './director';
import { onFreshStart } from './fresh-start';

/**
 * 明かりが割れたあと、項目や表紙のうさぎの中だけで起きていた故障が、ページぜんたい（ヘッダーもタブの題名も）へあふれ出す。
 * きっかけは、どれも訪問者のすることで、それぞれ違う：
 * draft：勢いよく送ると、まだ描き終わっていないページに着く / rise：手を止めていると、ページの裏から何かが押してくる /
 * rift：窓を離れて戻ると、ページが裂けて、ソースコードがのぞいている / reach：マウスが窓の上へ出ていくと、ページじゅうから線が伸びてくる /
 * scrawl：項目を塗りつぶすまで押すと、鉛筆が項目の外まで塗り始める
 */
export const STIRS = ['draft', 'rise', 'rift', 'reach', 'scrawl'] as const;
export type Stir = (typeof STIRS)[number];

/** 割れてから、暗さに目が慣れて、ひととおり見回すまで（ミリ秒） */
export const SETTLE_IN_MS = 18_000;
/** ページぜんたいのことが起きたあとの休み。まだ見せていない種類のときは、短くてよい */
export const STIR_REST_MS = { fresh: 26_000, again: 80_000 } as const;
/** 同じ種類が、もう一度起きるまで。何度も見た人には、さらに空ける */
export const SAME_REST_MS = [170_000, 300_000] as const;

export function createStirs(lead: Pick<typeof director, 'note' | 'ready' | 'hushed'> = director) {
  const rounds = new Map<Stir, { count: number; at: number }>();
  let darkAt = Infinity;
  let latest = -Infinity;
  let busy = false;

  /** いま起こしてよいか。はじめての種類は、訪問者がきっかけを作った以上、かならず見せる。2 回目からは、演出係の静けさも守る */
  function ready(stir: Stir, now = performance.now()) {
    const had = rounds.get(stir);
    if (busy || now < darkAt + SETTLE_IN_MS || lead.hushed(now)) return false;
    if (!had) return now >= latest + STIR_REST_MS.fresh;
    return now >= latest + STIR_REST_MS.again && now >= had.at + SAME_REST_MS[had.count > 1 ? 1 : 0] && lead.ready('plain', now);
  }
  return {
    /** 明かりが割れた・元に戻った */
    dark(on: boolean, now = performance.now()) { darkAt = on ? Math.min(darkAt, now) : Infinity; },
    ready,
    /** 起こしてよければ、何回目か（1〜）を返す。だめなら 0。sure は、最後まで押した人への答えなので、ほかのものが起きている間のほかは断らない */
    claim(stir: Stir, sure = false, now = performance.now()) {
      if (sure ? busy : !ready(stir, now)) return 0;
      const count = (rounds.get(stir)?.count ?? 0) + 1;
      rounds.set(stir, { count, at: now });
      latest = now;
      busy = true;
      lead.note('strong', now);
      return count;
    },
    /** 終わった。休みは、終わったところから数える */
    release(now = performance.now()) {
      busy = false;
      latest = now;
    },
    /** 途中でやめて、次へつなぐ。窓の上から出ていって別のタブを開くと、伸びた線（reach）のすぐあとに、裂け目（rift）の番が来るため */
    hand() {
      busy = false;
      latest = -Infinity;
    },
    /** 見せる前に引っこめた。見せていないことにして、次の機会を残す */
    forgive(stir: Stir) {
      const had = rounds.get(stir);
      if (had && had.count > 1) rounds.set(stir, { ...had, count: had.count - 1 });
      else rounds.delete(stir);
    },
    forget() { rounds.clear(); latest = -Infinity; busy = false; },
  };
}

export const stirs = createStirs();
onFreshStart(stirs.forget);
