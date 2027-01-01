import { FRONT_WORKS } from '../front-page';

/** 専用の見開き（2 つ続き）を組んである作品。ほかの作品をトップに選んだときは、1 ページに 1 つずつ、同じ形の見開きに載せる */
const SPREADS = ['arcane-chronicle', 'sunderplate', 'destiny-breaker'] as const;
export type SpreadWork = (typeof SPREADS)[number];
export const hasSpread = (id: string): id is SpreadWork => SPREADS.some((one) => one === id);

const own = FRONT_WORKS.filter(({ id }) => hasSpread(id)).length;
const works = 4;
const plain = works + own * 4;
const analysis = plain + Math.ceil((FRONT_WORKS.length - own) / 2) * 2;

/** 設定資料集のページ番号（見開きの、左のページ）。表紙の帯の目次と、各章の見開きが、同じものを読む。トップに載せる作品を替えると、うしろの番号も一緒に動く */
export const PAGE = { about: 2, works, plain, analysis, closing: analysis + 2 };
