import type { InterestDetail } from '../interest-details';

/*
 * 趣味「写真」の詳細ページの中身。
 * entries に 1 件ずつ足していく。空のあいだは公開サイトに入口を出さない。
 * 写真は public/interests/photo/ に置き、image に "interests/photo/xxx.webp" のように書く。
 */
export const PHOTO_DETAIL: InterestDetail = {
  layout: 'gallery',
  entries: [
    {
      title: { ja: '夕暮れの中庭', zh: '傍晚的庭院', en: 'Courtyard at Dusk' },
      date: '2025-06',
      image: 'interests/photo/golden-courtyard.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '芝桜', zh: '芝樱', en: 'Moss Phlox' },
      date: '2026-04',
      image: 'interests/photo/dew-on-phlox.webp',
    },
    {
      title: { ja: '東京タワーと寺の屋根', zh: '东京塔与寺院屋顶', en: 'Tokyo Tower and Temple Roofs' },
      date: '2025-09',
      image: 'interests/photo/temple-roofs-and-tower.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '雪の小道', zh: '雪后小路', en: 'Snowy Path' },
      date: '2026-02',
      image: 'interests/photo/winter-path.webp',
      imageTone: 'soft-haze',
    },
    {
      title: { ja: '川底の光', zh: '河底的光', en: 'Light on the Riverbed' },
      date: '2026-04',
      image: 'interests/photo/light-on-the-riverbed.webp',
    },
    {
      title: { ja: '夕方の湾岸ビル', zh: '傍晚的海边大楼', en: 'Bayside Building at Dusk' },
      date: '2026-10',
      image: 'interests/photo/windows-at-sunset.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '山頂の方位盤', zh: '山顶方位盘', en: 'Summit Direction Dial' },
      date: '2026-05',
      image: 'interests/photo/bronze-summit-dial.webp',
    },
    {
      title: { ja: '雲と屋根', zh: '云与屋顶', en: 'Clouds and a Roof' },
      date: '2026-08',
      image: 'interests/photo/roof-below-the-clouds.webp',
      imageTone: 'soft-haze',
    },
    {
      title: { ja: '花と水滴', zh: '花与水珠', en: 'Petals and Water Drops' },
      date: '2026-04',
      image: 'interests/photo/magenta-petals.webp',
      imageTone: 'muted',
    },
    {
      title: { ja: '木の根', zh: '树根', en: 'Tree Roots' },
      date: '2026-08',
      image: 'interests/photo/roots-on-the-forest-floor.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '庭園の石灯籠', zh: '庭园石灯笼', en: 'Garden Stone Lantern' },
      date: '2025-09',
      image: 'interests/photo/stone-lantern-in-sunlit-garden.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '街の雪', zh: '街上的雪', en: 'Snow in Town' },
      date: '2026-02',
      image: 'interests/photo/snow-between-buildings.webp',
      imageTone: 'soft-haze',
    },
    {
      title: { ja: '大きな木', zh: '大树', en: 'Big Tree' },
      date: '2026-05',
      image: 'interests/photo/forest-giant.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '林の空き地', zh: '林间空地', en: 'Forest Clearing' },
      date: '2025-07',
      image: 'interests/photo/dappled-clearing.webp',
    },
    {
      title: { ja: '木の実', zh: '果实', en: 'Berry' },
      date: '2026-05',
      image: 'interests/photo/golden-berry.webp',
    },
    {
      title: { ja: '夕日の光芒', zh: '夕阳光束', en: 'Evening Sunbeams' },
      date: '2025-06',
      image: 'interests/photo/sunbeams-over-the-trees.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '二重の虹', zh: '双彩虹', en: 'Double Rainbow' },
      date: '2025-06',
      image: 'interests/photo/rainbow-over-the-treetops.webp',
      imageTone: 'soft-haze',
    },
    {
      title: { ja: '岩と木陰', zh: '岩石与树荫', en: 'Rocks in Shade' },
      date: '2026-04',
      image: 'interests/photo/tree-over-the-rocks.webp',
    },
    {
      title: { ja: '花畑', zh: '花海', en: 'Flower Field' },
      date: '2026-04',
      image: 'interests/photo/across-the-flower-field.webp',
      imageTone: 'muted',
    },
    {
      title: { ja: '岩を流れる水', zh: '流过岩石的水', en: 'Water Over Rock' },
      date: '2026-05',
      image: 'interests/photo/water-over-layered-rock.webp',
      imageTone: 'muted',
    },
    {
      title: { ja: '積雲', zh: '积云', en: 'Cumulus Clouds' },
      date: '2025-07',
      image: 'interests/photo/sculpted-clouds.webp',
    },
    {
      title: { ja: '木漏れ日', zh: '树间的光', en: 'Sunlight Through the Trees' },
      date: '2026-05',
      image: 'interests/photo/sun-through-the-canopy.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: 'きのこ', zh: '蘑菇', en: 'Mushroom' },
      date: '2026-08',
      image: 'interests/photo/puffball-texture.webp',
    },
    {
      title: { ja: '冬の枝', zh: '冬天的树枝', en: 'Winter Branches' },
      date: '2026-02',
      image: 'interests/photo/winter-branches.webp',
      imageTone: 'soft-haze',
    },
    {
      title: { ja: '赤い葉', zh: '红叶', en: 'Red Leaves' },
      date: '2026-05',
      image: 'interests/photo/red-leaves-by-the-cliff.webp',
      imageTone: 'muted',
    },
    {
      title: { ja: '木の鳥居', zh: '木鸟居', en: 'Wooden Torii' },
      date: '2026-05',
      image: 'interests/photo/wooden-torii-in-sunlight.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '石灯籠と赤い葉', zh: '石灯笼与红叶', en: 'Stone Lantern and Red Leaves' },
      date: '2026-05',
      image: 'interests/photo/stone-lantern.webp',
    },
    {
      title: { ja: '雲海と湖', zh: '云海与湖', en: 'Sea of Clouds and a Lake' },
      date: '2025-07',
      image: 'interests/photo/clouds-and-lake-below.webp',
      imageTone: 'soft-haze',
    },
    {
      title: { ja: '青い山並み', zh: '远山', en: 'Blue Ridges' },
      date: '2026-05',
      image: 'interests/photo/ridges-in-blue.webp',
      imageTone: 'soft-haze',
    },
    {
      title: { ja: '夏の湖', zh: '夏天的湖', en: 'Summer Lake' },
      date: '2025-07',
      image: 'interests/photo/summer-water-and-clouds.webp',
      imageTone: 'muted',
      imageRotation: 0.8,
    },
  ],
};
