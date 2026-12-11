import type { InterestDetail } from '../interest-details';

/*
 * 趣味「登山」の詳細ページの中身。
 * entries に 1 件ずつ足していく。空のあいだは公開サイトに入口を出さない。
 * 標高やルートは meta に書く（例：{ ja: '標高 2,599 m・吉田ルート', ... }）。写真は public/interests/mountain/ に置く。
 */
export const MOUNTAIN_DETAIL: InterestDetail = {
  layout: 'gallery',
  entries: [
    {
      title: { ja: '富士山・ご来光', zh: '富士山·日出', en: 'Mt. Fuji: Sunrise' },
      date: '2025-07',
      image: 'interests/mountain/fuji-sunrise.webp',
    },
    {
      title: { ja: '霧の鳥居', zh: '雾中鸟居', en: 'Torii in Fog' },
      date: '2026-08',
      image: 'interests/mountain/torii-in-the-mist.webp',
    },
    {
      title: { ja: '沢', zh: '山溪', en: 'Mountain Stream' },
      date: '2026-05',
      image: 'interests/mountain/stream-over-stone.webp',
    },
    {
      title: { ja: '富士山・影富士', zh: '富士山·山影', en: 'Mt. Fuji: Its Shadow' },
      date: '2025-07',
      image: 'interests/mountain/shadow-of-fuji.webp',
    },
    {
      title: { ja: '雨の山並み', zh: '雨中群山', en: 'Ridges in Rain' },
      date: '2026-08',
      image: 'interests/mountain/rain-over-the-ridges.webp',
      imageTone: 'soft-haze',
    },
    {
      title: { ja: '山道', zh: '山路', en: 'Mountain Trail' },
      date: '2026-05',
      image: 'interests/mountain/woodland-trail.webp',
    },
    {
      title: { ja: '富士山・火口', zh: '富士山·火山口', en: 'Mt. Fuji: Crater' },
      date: '2025-07',
      image: 'interests/mountain/fuji-crater.webp',
    },
    {
      title: { ja: '谷の雲', zh: '山谷里的云', en: 'Clouds in the Valley' },
      date: '2026-08',
      image: 'interests/mountain/clouds-in-the-valley.webp',
    },
    {
      title: { ja: '滝', zh: '瀑布', en: 'Waterfall' },
      date: '2026-05',
      image: 'interests/mountain/waterfall-in-the-gorge.webp',
    },
    {
      title: { ja: '富士山・八合目', zh: '富士山·八合目', en: 'Mt. Fuji: 8th Station' },
      date: '2025-07',
      image: 'interests/mountain/fuji-eighth-station.webp',
    },
    {
      title: { ja: '霧の森', zh: '雾中森林', en: 'Foggy Forest' },
      date: '2026-08',
      image: 'interests/mountain/fogbound-forest.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '遠くの富士山', zh: '远处的富士山', en: 'Distant Mt. Fuji' },
      date: '2026-05',
      image: 'interests/mountain/distant-fuji.webp',
      imageTone: 'soft-haze',
    },
    {
      title: { ja: '富士山・雲海', zh: '富士山·云海', en: 'Mt. Fuji: Sea of Clouds' },
      date: '2025-07',
      image: 'interests/mountain/morning-above-the-clouds.webp',
      imageTone: 'muted',
    },
    {
      title: { ja: '杉の根', zh: '杉树根', en: 'Cedar Roots' },
      date: '2026-05',
      image: 'interests/mountain/cedar-roots-and-rocks.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '木の間の湖', zh: '林间的湖', en: 'Lake Through the Trees' },
      date: '2026-08',
      image: 'interests/mountain/lake-through-the-trees.webp',
    },
    {
      title: { ja: '富士山・斜面と雲', zh: '富士山·山坡与云', en: 'Mt. Fuji: Slope and Clouds' },
      date: '2025-07',
      image: 'interests/mountain/clouds-over-volcanic-slope.webp',
    },
    {
      title: { ja: '小さな滝', zh: '小瀑布', en: 'Small Cascade' },
      date: '2026-05',
      image: 'interests/mountain/cascade-in-the-green.webp',
      imageTone: 'muted',
    },
    {
      title: { ja: '木のトンネル', zh: '树木隧道', en: 'Tree Tunnel' },
      date: '2026-05',
      image: 'interests/mountain/woodland-arch.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '富士山・夜明け前', zh: '富士山·黎明前', en: 'Mt. Fuji: Before Dawn' },
      date: '2025-07',
      image: 'interests/mountain/before-sunrise.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '神社の石段', zh: '神社石阶', en: 'Shrine Steps' },
      date: '2026-05',
      image: 'interests/mountain/shrine-steps.webp',
    },
    {
      title: { ja: '木の間の雲海', zh: '林间云海', en: 'Sea of Clouds Through the Trees' },
      date: '2026-08',
      image: 'interests/mountain/clouds-framed-by-conifers.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '富士山・朝の雲', zh: '富士山·晨云', en: 'Mt. Fuji: Morning Clouds' },
      date: '2025-07',
      image: 'interests/mountain/sunlit-cloud-banks.webp',
    },
    {
      title: { ja: '森の上の雲', zh: '森林上空的云', en: 'Clouds Over the Forest' },
      date: '2026-08',
      image: 'interests/mountain/gathering-clouds-above-conifers.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '緑の稜線', zh: '绿色山脊', en: 'Green Ridgeline' },
      date: '2026-05',
      image: 'interests/mountain/framed-green-ridges.webp',
    },
    {
      title: { ja: '木の間の眺め', zh: '树间远景', en: 'View Between the Trees' },
      date: '2026-05',
      image: 'interests/mountain/lookout-framed-by-trees.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '富士山・火口の岩', zh: '富士山·火山口岩壁', en: 'Mt. Fuji: Crater Rocks' },
      date: '2025-07',
      image: 'interests/mountain/volcanic-ridges.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '山腹の日差し', zh: '山坡上的阳光', en: 'Sun on the Slope' },
      date: '2026-08',
      image: 'interests/mountain/light-on-the-mountainside.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '富士山・山腹の雲', zh: '富士山·山腰的云', en: 'Mt. Fuji: Clouds on the Slope' },
      date: '2025-07',
      image: 'interests/mountain/clouds-parting-over-fuji-slopes.webp',
      imageTone: 'soft-haze',
    },
    {
      title: { ja: '富士山・羽根雲', zh: '富士山·羽状云', en: 'Mt. Fuji: Feather Clouds' },
      date: '2025-07',
      image: 'interests/mountain/feathered-clouds.webp',
      imageTone: 'muted',
    },
    {
      title: { ja: '秩父盆地', zh: '秩父盆地', en: 'Chichibu Basin' },
      date: '2026-05',
      image: 'interests/mountain/view-over-chichibu.webp',
    },
  ],
};
