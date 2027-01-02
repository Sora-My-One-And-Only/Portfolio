import type { ThemeGroup } from './themes';
import type { Locale } from './interface-copy';

export const SETTINGS_COPY: Record<
  Locale,
  {
    settings: string;
    close: string;
    done: string;
    sound: string;
    bgm: string;
    playlist: string;
    repeatOne: string;
    track: string;
    previous: string;
    next: string;
    volume: string;
    sfx: string;
    sfxVolume: string;
    sfxNote: string;
    /** ゲームの世界のページでの、効果音の説明 */
    worldSfxNote: string;
    worldSilent: string;
    theme: string;
    themeNote: string;
    day: string;
    night: string;
    current: string;
    groups: Record<ThemeGroup, string>;
    reset: string;
  }
> = {
  ja: {
    settings: '設定',
    close: '閉じる',
    done: '完了',
    sound: 'サウンド',
    bgm: 'BGM',
    playlist: 'プレイリストをループ',
    repeatOne: '1曲リピート',
    track: '曲を選ぶ',
    previous: '前の曲',
    next: '次の曲',
    volume: 'BGM 音量',
    sfx: '効果音',
    sfxVolume: '効果音の音量',
    sfxNote: 'ページをめくる音',
    worldSfxNote: 'この世界だけの効果音',
    worldSilent: 'この世界の音は準備中',
    theme: '配色テーマ',
    themeNote: '昼と夜で、それぞれ別のテーマを選べます',
    day: '昼',
    night: '夜',
    current: '使用中',
    groups: { game: 'ゲーム', classic: '美術・旧世紀', modern: '美術・近現代', living: '暮らしの色' },
    reset: '初期設定に戻す',
  },
  zh: {
    settings: '设置',
    close: '关闭',
    done: '完成',
    sound: '声音',
    bgm: '背景音乐',
    playlist: '列表循环',
    repeatOne: '单曲循环',
    track: '选择曲目',
    previous: '上一首',
    next: '下一首',
    volume: '音乐音量',
    sfx: '音效',
    sfxVolume: '音效音量',
    sfxNote: '翻页的声音',
    worldSfxNote: '这个主题专属的音效',
    worldSilent: '这个主题的声音还在做',
    theme: '配色主题',
    themeNote: '白天和晚上可以选不同的颜色',
    day: '日间',
    night: '夜间',
    current: '使用中',
    groups: { game: '游戏', classic: '美术·旧世纪', modern: '美术·近现代', living: '日常的颜色' },
    reset: '恢复默认',
  },
  en: {
    settings: 'Settings',
    close: 'Close',
    done: 'Done',
    sound: 'Sound',
    bgm: 'Music',
    playlist: 'Loop playlist',
    repeatOne: 'Repeat one',
    track: 'Choose track',
    previous: 'Previous track',
    next: 'Next track',
    volume: 'Music volume',
    sfx: 'Sound effects',
    sfxVolume: 'Effects volume',
    sfxNote: 'The sound of turning pages',
    worldSfxNote: 'Sounds made for this world',
    worldSilent: 'Sound for this world is on its way',
    theme: 'Colour theme',
    themeNote: 'You can pick a different one for day and night',
    day: 'Day',
    night: 'Night',
    current: 'In use',
    groups: { game: 'Games', classic: 'Classic art', modern: 'Modern art', living: 'Everyday colours' },
    reset: 'Reset to default',
  },
};
