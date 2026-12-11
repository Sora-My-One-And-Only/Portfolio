import type { InterestDetail } from '../interest-details';

/*
 * 趣味「旅行」の詳細ページの中身。
 * entries に 1 件ずつ足していく。空のあいだは公開サイトに入口を出さない。
 * 写真は public/interests/travel/ に置く。
 */
export const TRAVEL_DETAIL: InterestDetail = {
  layout: 'gallery',
  entries: [
    {
      title: { ja: '東京タワー', zh: '东京塔', en: 'Tokyo Tower' },
      date: '2025-09',
      image: 'interests/travel/tokyo-tower-at-blue-hour.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '長瀞', zh: '长瀞', en: 'Nagatoro' },
      date: '2026-04',
      image: 'interests/travel/nagatoro-reflections.webp',
    },
    {
      title: { ja: 'みなとみらいの夜景', zh: '横滨港未来夜景', en: 'Minato Mirai at Night' },
      date: '2026-02',
      image: 'interests/travel/yokohama-waterfront.webp',
      imageTone: 'muted',
    },
    {
      title: { ja: '本栖湖', zh: '本栖湖', en: 'Lake Motosu' },
      date: '2025-07',
      image: 'interests/travel/lake-motosu-shore.webp',
      imageTone: 'muted',
      imageRotation: 0.9,
    },
    {
      title: { ja: '東京ビッグサイト', zh: '东京国际展示场', en: 'Tokyo Big Sight' },
      date: '2026-10',
      image: 'interests/travel/tokyo-big-sight-at-evening.webp',
    },
    {
      title: { ja: '御茶ノ水', zh: '御茶之水', en: 'Ochanomizu' },
      date: '2025-09',
      image: 'interests/travel/ochanomizu-at-night.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '川辺の草地', zh: '河边草地', en: 'Riverside Meadow' },
      date: '2026-04',
      image: 'interests/travel/water-meadow.webp',
    },
    {
      title: { ja: '赤いアーチ', zh: '红色拱门', en: 'Red Arch' },
      date: '2026-01',
      image: 'interests/travel/red-arch-at-night.webp',
      imageTone: 'muted',
    },
    {
      title: { ja: '横浜港・桟橋', zh: '横滨港·栈桥', en: 'Yokohama: The Pier' },
      date: '2026-02',
      image: 'interests/travel/yokohama-pier-night-lights.webp',
      imageTone: 'muted',
    },
    {
      title: { ja: '渓谷の岩壁', zh: '峡谷岩壁', en: 'Gorge Cliffs' },
      date: '2026-04',
      image: 'interests/travel/cliff-in-late-light.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '林の中のお堂', zh: '林中小堂', en: 'Small Hall in the Woods' },
      date: '2025-09',
      image: 'interests/travel/small-hall-in-the-trees.webp',
    },
    {
      title: { ja: '川に架かる橋', zh: '河上的桥', en: 'River Bridge' },
      date: '2026-04',
      image: 'interests/travel/bridge-over-the-river.webp',
    },
    {
      title: { ja: '雪の線路', zh: '雪中铁轨', en: 'Snowy Tracks' },
      date: '2026-02',
      image: 'interests/travel/tracks-under-snow.webp',
      imageTone: 'soft-haze',
      imageRotation: 0.45,
    },
    {
      title: { ja: '横浜港・帆船', zh: '横滨港·帆船', en: 'Yokohama: Sailing Ship' },
      date: '2026-02',
      image: 'interests/travel/sailing-ship-in-yokohama.webp',
    },
    {
      title: { ja: '湾岸のビル', zh: '海边的双塔大楼', en: 'Twin Towers by the Bay' },
      date: '2026-10',
      image: 'interests/travel/building-by-the-bay.webp',
    },
    {
      title: { ja: '駅のホーム', zh: '车站站台', en: 'Station Platform' },
      date: '2026-04',
      image: 'interests/travel/sunlight-along-the-platform.webp',
    },
    {
      title: { ja: 'ホームと線路', zh: '站台与铁轨', en: 'Platforms and Tracks' },
      date: '2026-04',
      image: 'interests/travel/between-two-platforms.webp',
    },
    {
      title: { ja: '列柱の庭園', zh: '柱廊庭园', en: 'Colonnade Garden' },
      date: '2025-09',
      image: 'interests/travel/garden-and-colonnade.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '霧の社殿', zh: '雾中神社', en: 'Shrine in Fog' },
      date: '2026-08',
      image: 'interests/travel/mist-over-the-shrine-roof.webp',
      imageTone: 'soft-haze',
    },
    {
      title: { ja: '秩父の街', zh: '秩父街景', en: 'Chichibu Town' },
      date: '2026-04',
      image: 'interests/travel/chichibu-overlook.webp',
    },
    {
      title: { ja: '街の眺め', zh: '城市远眺', en: 'City View' },
      date: '2025-11',
      image: 'interests/travel/city-from-above.webp',
    },
    {
      title: { ja: '街の広場', zh: '城市广场', en: 'City Plaza' },
      date: '2025-09',
      image: 'interests/travel/city-plaza.webp',
    },
    {
      title: { ja: '夕暮れの湾岸', zh: '黄昏的海湾', en: 'Bay at Sunset' },
      date: '2026-10',
      image: 'interests/travel/bay-silhouettes.webp',
    },
    {
      title: { ja: '運河の夕日', zh: '运河落日', en: 'Sunset on the Canal' },
      date: '2026-10',
      image: 'interests/travel/sunset-over-the-canal.webp',
    },
    {
      title: { ja: '白い鳥居', zh: '白色鸟居', en: 'White Torii' },
      date: '2025-09',
      image: 'interests/travel/torii-after-sunset.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '緑の小道', zh: '绿荫小路', en: 'Green Path' },
      date: '2026-04',
      image: 'interests/travel/greenway-around-the-bend.webp',
    },
    {
      title: { ja: '社殿', zh: '神社正殿', en: 'Shrine Hall' },
      date: '2026-02',
      image: 'interests/travel/shrine-in-warm-light.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '三峯神社', zh: '三峯神社', en: 'Mitsumine Shrine' },
      date: '2026-08',
      image: 'interests/travel/mitsumine-shrine-approach.webp',
    },
    {
      title: { ja: '東京タワーのふもと', zh: '东京塔脚下', en: 'At the Foot of Tokyo Tower' },
      date: '2025-09',
      image: 'interests/travel/tower-park-at-night.webp',
      imageTone: 'open-shadows',
    },
    {
      title: { ja: '秋の中庭', zh: '秋日庭院', en: 'Autumn Courtyard' },
      date: '2025-11',
      image: 'interests/travel/autumn-light-in-the-courtyard.webp',
      imageTone: 'open-shadows',
    },
  ],
};
