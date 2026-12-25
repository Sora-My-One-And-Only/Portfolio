import type { ProfileTopic } from '../../../content/profile';

/** ドット絵。1 文字が 1 ドット */
export const TOOLS: Record<ProfileTopic, readonly string[]> = {
  intro: [
    '...######...',
    '..#oooooo#..',
    '.#oooooooo#.',
    '.#o##oo##o#.',
    '.#o##oo##o#.',
    '.#oooooooo#.',
    '.#oo####oo#.',
    '..#oooooo#..',
    '...######...',
    '..#xxxxxx#..',
    '.#xxxxxxxx#.',
    '############',
  ],
  qa: [
    '..########..',
    '.#oooooooo#.',
    '#ooo####ooo#',
    '#oo##oo##oo#',
    '#oooooo##oo#',
    '#ooooo##ooo#',
    '#oooo##oooo#',
    '#oooooooooo#',
    '#oooo##oooo#',
    '.#oooooooo#.',
    '..##o#####..',
    '...##.......',
  ],
  playlog: [
    '............',
    '............',
    '..##....##..',
    '.#oo####oo#.',
    '#oo#oooo#xo#',
    '#o###ooxoox#',
    '#oo#oooo#xo#',
    '#oooooooooo#',
    '#oo######oo#',
    '#o#......#o#',
    '.#........#.',
    '............',
  ],
  skills: [
    '.......##.##',
    '......#o#.#o',
    '......#o###o',
    '......#ooooo',
    '.....#oxo###',
    '....#oxo#...',
    '...#oxo#....',
    '..#oxo#.....',
    '.#oxo#......',
    '#oxo#.......',
    '#oo#........',
    '.##.........',
  ],
};

export const EGG = [
  '...###...',
  '..#ooo#..',
  '.#ooooo#.',
  '.#oxoxo#.',
  '#ooooooo#',
  '#xoxoxox#',
  '#ooooooo#',
  '#oxoxoxo#',
  '#ooooooo#',
  '.#ooooo#.',
  '..#####..',
] as const;

/** 卵ごとの地の色と模様の色 */
export const EGG_COLORS = [
  ['#ff7fc4', '#fff0a8'], ['#7ee06a', '#2f7d62'], ['#5fd9ff', '#ffffff'], ['#c98bff', '#ffd76b'], ['#ffab4c', '#d63e3e'],
] as const;

/** 記録をつける電話 */
export const PHONE = [
  '...##########...',
  '..#oooooooooo#..',
  '.#oo########oo#.',
  '.#oo#......#oo#.',
  '.####.####.####.',
  '.....#xxxx#.....',
  '...###xxxx###...',
  '..#xxxxxxxxxx#..',
  '..#xx##ww##xx#..',
  '.#xx#wwwwww#xx#.',
  '.#xx#ww##ww#xx#.',
  '.#xx#ww##ww#xx#.',
  '.#xx#wwwwww#xx#.',
  '.#xxx##ww##xxx#.',
  '.#xxxxxxxxxxxx#.',
  '.##############.',
] as const;
