import type { Inks } from './ink';

/** 6 枚の海報の墨。章の順：宇宙・高空・地上・星図・募集・日の出。どれも、塗りつぶした色だけで刷る */
const NIGHT: Inks['shell'] = ['#101317', '#23292f', '#434c55', '#f1ebd9'], GOLD: Inks['mark'] = ['#8f5d00', '#dc9f00', '#ffd21a', '#fff3b4'], PAPER: Inks['fur'] = ['#9d9685', '#d2cab6', '#f8f3e6', '#ffffff'];
export const POSTERS: Inks[] = [
  { bg: '#0b0d11', other: '#161b22', plan: 0, shell: NIGHT, steel: ['#1a1f25', '#39424b', '#73808a', '#f1ebd9'], mark: GOLD, cloth: ['#b98400', '#efb608', '#ffd21a', '#fff0a4'], fur: PAPER, sun: [-0.62, 0.55, 0.56] },
  { bg: '#89a4af', other: '#98b0ba', plan: 2, shell: ['#13171b', '#262d33', '#48525a', '#f4f6f1'], steel: ['#252d33', '#4e5a63', '#8b98a0', '#f4f6f1'], mark: GOLD, cloth: ['#a7bcc4', '#c4d3d8', '#e9f0ef', '#ffffff'], fur: PAPER, sun: [-0.62, 0.55, 0.56] },
  { bg: '#ffcd12', other: '#ffd94c', plan: 0, shell: ['#0e0e0f', '#222223', '#434240', '#fff4c9'], steel: ['#171716', '#383733', '#75705f', '#fff4c9'], mark: ['#b9a878', '#e6dab2', '#fffaeb', '#ffffff'], cloth: ['#d49a00', '#efb700', '#ffe37d', '#fff8da'], fur: PAPER, sun: [-0.60, 0.62, 0.50] },
  { bg: '#0b0e12', other: '#121920', plan: 0, shell: NIGHT, steel: ['#17333e', '#2d6274', '#73bccf', '#e2f8ff'], mark: GOLD, cloth: ['#2a3138', '#4a555f', '#87949e', '#eef2f0'], fur: PAPER, sun: [-0.62, 0.50, 0.60] },
  { bg: '#ece5d2', other: '#e0d8c0', plan: 1, shell: ['#121314', '#28292a', '#4b4b49', '#fbf6e6'], steel: ['#2b2a28', '#55534d', '#948f82', '#fbf6e6'], mark: GOLD, cloth: ['#a06a00', '#e5a900', '#ffd21a', '#ffe978'], fur: ['#b3ab97', '#d6cdb8', '#fffdf6', '#ffffff'], sun: [-0.58, 0.60, 0.55] },
  { bg: '#ffc60a', other: '#ffd94c', plan: 1, shell: ['#0e0e0f', '#222223', '#434240', '#fff4c9'], steel: ['#171716', '#383733', '#75705f', '#fff4c9'], mark: ['#b9a878', '#e6dab2', '#fffaeb', '#ffffff'], cloth: ['#17181a', '#26272a', '#3c3d3f', '#6b6a63'], fur: PAPER, sun: [-0.40, 0.50, 0.77] },
];
