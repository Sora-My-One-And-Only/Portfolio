import type { PageCut } from '../../layout/SubPageTransition';

/**
 * ページの入れ替わり：雲の塊を抜けていくように、向かい風でいまのページが左へ吹き払われ、次のページが右から晴れてくる。
 * トップページの中には画面に固定した章があり、動かしたり、ぼかしたりすると位置がずれるので、透け具合だけで見せる
 */
// 斜めにすると、縦に長いページでは、上と下で晴れ方がずれる。まっすぐ横へ流す
const veil = (from: string, to: string) => `linear-gradient(90deg, ${from} 34%, ${to} 66%)`;
const [CLEAR, SOLID] = ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 1)'];
const EASE = [0.45, 0, 0.25, 1] as const;

export const SKY_CUT: PageCut = {
  from: { opacity: 1, maskImage: veil(CLEAR, SOLID), maskSize: '300% 100%', maskPosition: '0% 0%' },
  // maskImage も書いておく：Motion は、動かした値しか描き直さないので、書かないと、最後に外したはずの幕が残る
  rest: () => ({ maskImage: veil(CLEAR, SOLID), maskPosition: '100% 0%', transition: { duration: 0.75, ease: EASE }, transitionEnd: { maskImage: 'none' } }),
  gone: () => ({ maskImage: veil(SOLID, CLEAR), maskSize: '300% 100%', maskPosition: ['0% 0%', '100% 0%'], transition: { duration: 0.5, ease: EASE, maskImage: { duration: 0 } } }),
};
