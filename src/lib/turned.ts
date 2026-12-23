import { createContext } from 'react';

/** 訪問者が使ったあとに、別の言葉へ変わったもの。中身を見たカード・記事の id と、連絡先のボタン（send / copy） */
export const TurnedContext = createContext<ReadonlySet<string>>(new Set());

/** 2 階層目から戻って、画面の故障がおさまってから変わるまで（ミリ秒）。いつもの題名が一度見えてから変わる */
export const TURN_MS = 1500;
/** ボタンを押してから変わるまで。コピーは「コピーしました」を読み終えたあとにする */
export const BUTTON_TURN_MS = { send: 1600, copy: 2700 } as const;
/** 1 つ変わるごとの積み重ね（lib/dread.ts）。鍵のかかった項目に触れたときより小さくする */
export const TURN_DREAD = 0.05;
