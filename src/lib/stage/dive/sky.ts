import { Scene } from 'three';
import { ground } from './ink';
import { rush } from './scraps';
import { HALF, type Frame, type Moment } from './view';

/** プロフィール：雲の中を、まっすぐ落ちている。動くのは、線と雲だけ（ポッドは、world が別に刷る） */
export function descent() {
  const scene = new Scene(), sky = ground(), wind = rush(); scene.add(sky.sheet, ...wind.all);
  return { scene, ground: sky, tick({ time, calm }: Moment, { aspect }: Frame) { wind.tick(calm ? 1.7 : time, HALF * aspect, 9); } };
}
