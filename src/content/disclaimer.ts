import type { WorldId } from '../lib/worlds';
import type { Locale } from './interface-copy';

/** サイト全体の断り書き。ゲームの名前・画像を使っているので、公式と間違えられないよう、いつものサイトではフッターに、表版でははじめの注意書きに出す */
export const SITE_NOTICE: Record<Locale, string> = {
  ja: '個人のポートフォリオサイトです。各ゲーム会社とは関係がなく、承認や後援も受けていません。ゲームの名称・商標・画像の権利は、それぞれの権利者にあります。',
  zh: '本站是个人作品集，与各游戏公司无关，也未获其授权或认可。游戏的名称、商标和图片，权利归各自的权利方所有。',
  en: 'This is a personal portfolio. It is not affiliated with or endorsed by any game company. Game titles, trademarks and images belong to their respective owners.',
};

/** 世界のページの、もとになったゲームの権利者。世界を足したら、ここにも書く */
const WORLD_OWNERS: Record<WorldId, string> = {
  strand: 'Sony Interactive Entertainment / KOJIMA PRODUCTIONS',
  cyber: 'CD PROJEKT RED',
  portal: 'Valve',
  outer: 'Mobius Digital / Annapurna Interactive',
  well: 'Shared Memory / Bigmode',
  ring: 'FromSoftware / Bandai Namco Entertainment',
  sky: 'Cygames',
  kratos: 'Sony Interactive Entertainment',
  pair: 'Hazelight / Electronic Arts',
  rift: 'Riot Games',
  rebirth: 'SQUARE ENIX',
  rescue: 'CAPCOM',
  last: 'Sony Interactive Entertainment / Naughty Dog',
};

const UNOFFICIAL: Record<Locale, (owner: string) => string> = {
  ja: owner => `非公式のファン作品です。${owner} の承認や後援は受けていません。`,
  zh: owner => `这是非官方的粉丝作品，未经 ${owner} 授权或认可。`,
  en: owner => `This is an unofficial fan work and is not approved or endorsed by ${owner}.`,
};

/** Riot Games は、ファン作品に載せる文を英語で決めている（https://www.riotgames.com/en/legal）。訳さずに、そのまま添える */
const RIOT_NOTICE = 'This page was created under Riot Games\' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.';

export const worldNotice = (world: WorldId, locale: Locale) =>
  UNOFFICIAL[locale](WORLD_OWNERS[world]) + (world === 'rift' ? ` ${RIOT_NOTICE}` : '');
