/** メモリの少ない端末や、コア数の少ない携帯向け。未申告の値は 0 とみなさない。
 * コア数は、メモリも申告するブラウザー（Chrome 系）のものだけを見る：iPhone は、速い機種でも 2 か 4 としか答えない（機種を見分けられないようにするため）ので、
 * そのまま信じると、どの iPhone も簡素な画面になる。 */
export function economy(memory: number | undefined, cores: number | undefined, touch: boolean, saveData: boolean) {
  const few = cores != null && cores > 0 && cores <= (touch ? 4 : 2);
  return saveData || (memory != null && memory > 0 && (memory <= 4 || few));
}

/** これより長い間隔は、重いのか、一度きりのつかえなのか、1 コマだけでは見分けがつかない（ミリ秒） */
const LONG_MS = 99;

/** 小さい画面でも最初から 1 フレームを待たせない。短い突発負荷や復帰直後は除き、
 * 何度も期限を越えたときだけ解像度を 1 段落とす。文字・当たり判定は CSS ピクセルのまま。 */
export function rasterBudget(lite: boolean, limit: number, streak: number, floor: number, step: number, cooldown: number) {
  let debt = 0, stalls = 0, scale = lite ? 0.88 : 1;
  const minimum = lite ? Math.max(floor, 0.59) : floor;
  return {
    get scale() { return scale; },
    sample(ms: number, active = true) {
      if (scale <= minimum) return;
      // 2 段落としても、まだ足りないほど遅いなら、3 倍に数えて、2 段まとめて落とす（lib/strain.ts と同じ決め方）
      const far = !lite && ms * step ** 4 > limit, weight = far ? 3 : 1;
      if (debt < 0) { debt += weight; return; }
      // 復帰時の大きな間隔は除外する。極端に遅い端末で毎回 100 ms 以上かかるときは
      // そのまま固まらないよう、続けて観測した分だけを遅れとして扱う。
      stalls = active && ms >= LONG_MS && (!lite || ms < 500) ? stalls + 1 : 0;
      // 続いていない長い間隔は、遅れにも余裕にも数えない（余裕に数えると、0.1 秒の前後を行き来する端末が、細かいまま、いつまでもかくかくする）
      if (ms >= LONG_MS && stalls < 3) return;
      const late = active && ms > (lite ? 18 : limit);
      debt = late ? debt + weight : Math.max(0, debt - (lite ? 0.35 : 0.6));
      if (debt > (lite ? 8 : streak)) {
        scale = Math.max(minimum, scale * step ** (far ? 2 : 1));
        debt = lite ? -45 : -cooldown;
      }
    },
  };
}

/** ページを開いた時点で一度だけ決める。?quality=full / lite で明示的に選べる。 */
export function compactGraphics(heavyStreet = false) {
  const quality = new URLSearchParams(globalThis.location?.search).get('quality');
  if (quality === 'full' || quality === 'lite') return quality === 'lite';
  const device = globalThis.navigator as (Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }) | undefined;
  const touch = !!globalThis.matchMedia?.('(pointer: coarse)').matches;
  // 街の全景だけはメモリの多い携帯でも重い。明示的な full の指定を優先する。
  return (heavyStreet && touch && globalThis.innerWidth < 800)
    || economy(device?.deviceMemory, device?.hardwareConcurrency, touch, !!device?.connection?.saveData);
}
