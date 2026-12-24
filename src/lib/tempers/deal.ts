import { onFreshStart } from '../fresh-start';
import { isCalm } from '../omote';
import { read, write } from '../reader-storage';

/**
 * 鍵のかかった項目の「性子」。触れたときの反応を、項目ごとに変えるために配る（どれも同じ反応だと、2 つ目から先が読めてしまう）。
 * scribble：だれかが鉛筆で囲み、塗りつぶす / torn：信号が裂けて、別の項目がのぞく / shy：近づくと逃げ、裏返る /
 * mimic：手を止めると、同じ所を同じ調子で押し返す / drawing：離れて戻るたびに、落書きが近づいている / ink：墨で塗られ、押し続けると目が開く
 */
export const TEMPERS = ['scribble', 'torn', 'shy', 'drawing', 'mimic', 'ink'] as const;
export type TemperId = (typeof TEMPERS)[number];
/** 小さな項目（2 階層目のタブなど）でも、何が起きたか分かるもの */
const SMALL: readonly TemperId[] = ['torn', 'ink'];

const KEY = 'omote-tempers';
/** 見たのがいちばん前のものから並べる。はじめて来た人には、手書きから見せ、残りは毎回変える */
export function orderOf(seen: readonly string[], random = Math.random): TemperId[] {
  const known = seen.filter((id): id is TemperId => TEMPERS.includes(id as TemperId));
  const fresh = TEMPERS.filter(id => !known.includes(id)).map(id => ({ id, at: id === 'scribble' ? -1 : random() })).sort((a, b) => a.at - b.at).map(({ id }) => id);
  return [...fresh, ...known];
}

export function createDeal(load: () => readonly string[], save: (seen: TemperId[]) => void, random = Math.random) {
  const dealt = new Map<string, TemperId>();
  let queue: TemperId[] = [];
  return {
    of: (item: string) => dealt.get(item),
    /** item の性子を決める。ひととおり配るまで、同じものは配らない */
    deal(item: string, small = false): TemperId {
      const had = dealt.get(item);
      if (had) return had;
      const suits = (id: TemperId) => !small || SMALL.includes(id);
      if (!queue.some(suits)) queue = [...queue, ...orderOf(load(), random).filter(id => !queue.includes(id))];
      const [given] = queue.splice(queue.findIndex(suits), 1);
      dealt.set(item, given);
      save([...load().filter((id): id is TemperId => id !== given), given] as TemperId[]);
      return given;
    },
    forget() { dealt.clear(); queue = []; },
  };
}

export const tempers = createDeal(() => (read(KEY) || '').split(',').filter(Boolean), seen => write(KEY, seen.join(',')));
onFreshStart(tempers.forget);

/** 項目の性子。まだ決まっていなければ、いま決める。動きを減らす設定の人には、動かない墨だけにする */
export const temperFor = (item: HTMLElement): TemperId => isCalm() ? 'ink' : tempers.deal(item.dataset.shut!, item.offsetHeight < 56);
