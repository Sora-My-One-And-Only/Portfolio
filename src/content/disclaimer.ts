import type { WorldId } from '../lib/worlds';
import type { Locale } from './interface-copy';

/** サイト全体の断り書き。ゲームの名前・画像を使っているので、公式と間違えられないよう、いつものサイトではフッターに、表版でははじめの注意書きに出す */
export const SITE_NOTICE: Record<Locale, string> = {
  ja: '個人のポートフォリオサイトです。各ゲーム会社とは関係がなく、承認や後援も受けていません。ゲームの名称・商標・画像の権利は、それぞれの権利者にあります。',
  zh: '本站是个人作品集，与各游戏公司无关，也未获其授权或认可。游戏的名称、商标和图片，权利归各自的权利方所有。',
  en: 'This is a personal portfolio. It is not affiliated with or endorsed by any game company. Game titles, trademarks and images belong to their respective owners.',
};

/** 権利者の決まりで、断り書きを載せる世界だけに書く。ほかの世界は、画面をどれも自分で作っていて、入口とフッターで断ってあるので、書かない。
    Riot Games は、ファン作品に載せる文を英語で決めている（https://www.riotgames.com/en/legal）。訳さずに、そのまま添える */
const RIOT_NOTICE = 'This page was created under Riot Games\' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.';

export const WORLD_NOTICE: Partial<Record<WorldId, Record<Locale, string>>> = {
  rift: {
    ja: `非公式のファン作品です。Riot Games の承認や後援は受けていません。 ${RIOT_NOTICE}`,
    zh: `这是非官方的粉丝作品，未经 Riot Games 授权或认可。 ${RIOT_NOTICE}`,
    en: `This is an unofficial fan work and is not approved or endorsed by Riot Games. ${RIOT_NOTICE}`,
  },
};
