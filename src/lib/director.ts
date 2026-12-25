/**
 * 表版ぜんたいの演出係。ひとりでに起きる異変は、別々の時計で動いていても、起こす前に、かならずここへ尋ねる（claim）。
 * 1 つ起きたら、強さに合わせてしばらく静かにし、小さいもの → 大きいもの と積み重なって山（PEAK）を越えたら、長く休ませる。
 * 次々に起きると慣れてしまい、謎を考える時間もなくなるため。種類を増やしても、起きる回数は増えない。
 * 訪問者が自分で起こしたことは、断らずに記録だけして（note）、そのあとを静かにする。
 */
export type Weight = 'slight' | 'plain' | 'strong';

const LOAD: Record<Weight, number> = { slight: 1, plain: 2, strong: 3 };
/** 起きてから、次が起きてもよくなるまで（ミリ秒） */
export const RESTS: Record<Weight, readonly [number, number]> = {
  slight: [14_000, 22_000], plain: [24_000, 36_000], strong: [34_000, 48_000],
};
export const PEAK = 6;
/** 山を越えたあとの休み。この間に、手がかりを考えてもらう */
export const RELIEF_MS = 45_000;

export function createDirector(random = Math.random) {
  let tension = 0;
  let quietUntil = -Infinity;
  let hushedUntil = -Infinity;

  function note(weight: Weight, now = performance.now()) {
    tension += LOAD[weight];
    const [low, high] = RESTS[weight];
    let rest = low + random() * (high - low);
    if (tension >= PEAK) {
      tension = 0;
      rest = Math.max(rest, RELIEF_MS);
    }
    quietUntil = Math.max(quietUntil, now + rest);
  }
  /** いま起こしてよいか。大きいものは、先に小さいものが起きてからにする */
  const ready = (weight: Weight, now = performance.now()) => now >= quietUntil && !(weight === 'strong' && !tension);
  return {
    note, ready,
    /** 起こしてよければ、起きたことにして true を返す */
    claim(weight: Weight, now = performance.now()) {
      if (!ready(weight, now)) return false;
      note(weight, now);
      return true;
    },
    /** これから大きなことが起きる前や、うさぎが話している間は、何も起こさない */
    hush(ms: number, now = performance.now()) {
      hushedUntil = Math.max(hushedUntil, now + ms);
      quietUntil = Math.max(quietUntil, now + ms);
    },
    /** hush で黙らせている最中か。訪問者が自分で起こす異変も、この間だけは控える（lib/page-stir.ts） */
    hushed: (now = performance.now()) => now < hushedUntil,
  };
}

export const director = createDirector();
