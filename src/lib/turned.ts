import { createContext } from 'react';
import { onFreshStart } from './fresh-start';
import { createBag } from './shuffle';

/** 訪問者が使ったあとに、別の言葉へ変わったもの。中身を見たカード・記事の id と、連絡先のボタン（send / copy） */
export const TurnedContext = createContext<ReadonlySet<string>>(new Set());

/** 2 階層目から戻って、画面の故障がおさまってから変わるまで（ミリ秒）。いつもの題名が一度見えてから変わる */
export const TURN_MS = 1500;
/** ボタンを押してから変わるまで。コピーは「コピーしました」を読み終えたあとにする */
export const BUTTON_TURN_MS = { send: 1600, copy: 2700 } as const;
/** 1 つ変わるごとの積み重ね（lib/dread.ts）。鍵のかかった項目に触れたときより小さくする */
export const TURN_DREAD = 0.05;

/**
 * 変わり方。rip：一度だけ裂ける / pencil：鉛筆で消されて、上から書かれる / bands：信号の帯がずれて、別の言葉が混ざる /
 * retype：だれかが 1 文字ずつ消して、打ち直す / seep：前の言葉がにじんで沈み、別の言葉が浮いてくる
 */
export const TURN_WAYS = ['rip', 'pencil', 'bands', 'retype', 'seep'] as const;
export type TurnWay = (typeof TURN_WAYS)[number];
const nextWay = createBag(TURN_WAYS);
const ways = new Map<string, TurnWay>();
onFreshStart(() => ways.clear());
/** もの（id）ごとの変わり方。ひととおり出るまで、同じものは続けない */
export function turnOf(id: string) {
  const way = ways.get(id) ?? nextWay();
  ways.set(id, way);
  return way;
}
