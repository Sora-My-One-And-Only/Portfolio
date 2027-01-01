import type { WorldId } from '../lib/worlds';
import { GAME_ANALYSES, type GameAnalysis } from './game-analysis';
import { PROJECTS_DATA, type ProjectSpec } from './works';

/**
 * トップページと世界のページに、はじめから並べておく作品と記事。
 * 作品も記事もこれから増えていくので、全部は載せない：ここに書いたものだけを大きく見せ、残りは「すべて見る」の先に置く。
 * 作品や記事を足しても、章の版面は変わらない。トップに出すものを入れ替えたいときだけ、この並びを書きかえる
 */
const WORKS = ['arcane-chronicle', 'sunderplate', 'destiny-breaker'];
const ARTICLES = ['resident-evil-dda', 'zelda-openworld', 'death-stranding', 'outer-wilds', 'elden-ring-dungeons', 'onimusha-combat'];

/** その世界のゲームを取り上げた記事。その世界では、いちばん先に読んでほしいので、先頭に置く */
const OWN: Partial<Record<WorldId, string[]>> = {
  rescue: ['resident-evil-dda'],
  zelda: ['zelda-openworld'],
  strand: ['death-stranding'],
  outer: ['outer-wilds'],
  ring: ['elden-ring-dungeons'],
  xvi: ['ff16-review'],
  sky: ['granblue-relink'],
  last: ['tlou-part1', 'tlou-part2'],
  well: ['animal-well'],
};

/** 章に並べる記事の数。版面がいちばんきれいに決まる数を、世界ごとに選ぶ。書いていない世界は 6 本 */
const SHOWN: Partial<Record<WorldId, number>> = {};

const pick = <T extends { id: string }>(all: T[], ids: string[]) => ids.flatMap(id => all.find(one => one.id === id) ?? []);

export const FRONT_WORKS: ProjectSpec[] = pick(PROJECTS_DATA, WORKS);

/** 全部の記事を、その世界で見せたい順に並べたもの。題名の一覧を、何本かずつめくって見せる世界で使う */
export const allArticles = (world?: WorldId): GameAnalysis[] => {
  const first = pick(GAME_ANALYSES, [...new Set([...(world ? OWN[world] ?? [] : []), ...ARTICLES])]);
  return [...first, ...GAME_ANALYSES.filter(one => !first.includes(one))];
};

/** 章に並べる記事。3D の場面が、並びと同じ順番で物を置くので、画面の部品と場面は、どちらもここから受け取る */
export const frontArticles = (world?: WorldId): GameAnalysis[] => allArticles(world).slice(0, (world && SHOWN[world]) ?? 6);
