import type { Locale } from '../interface-copy';

/** 前もって言っておくだけの言葉。鳴ったあとに何が起きるかは、言わない（lib/forewarning.ts） */
export const FOREWARNING: Record<Locale, string[]> = {
  ja: ['そうだ。あとで、明かりが三回鳴ったら、', '……終わるまで、ふり向かないでね。二回なら、だいじょうぶ。'],
  zh: ['对了。等一下灯要是响了三声，', '……先别回头。只响两声的话，没关系。'],
  en: ['Oh, right. If the light buzzes three times later,', "...don't turn around until it stops. Two is fine."],
};
