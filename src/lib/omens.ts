import { director } from './director';
import { onFreshStart } from './fresh-start';

/**
 * ページを開いている間に 1 回だけ起きる異変。二度と起きないので、見まちがいだったのか、確かめようがない。
 * peek：表紙からいなくなったうさぎが、端からのぞいている / extra：作品が 1 つ増えている / nav：ヘッダーのリンクが話しかけてくる /
 * owner：フッターの伏せ字が、訪問者の名前になる / creep：手を止めていると、画面がひとりでに下りていく /
 * steps：送るのに合わせて足音がして、止めても、まだ何歩か続く /
 * breath：明かりが割れたあとの足音。止まると、最後の 1 歩の代わりに、すぐ後ろで息をする / clipboard：コピーした文に、一行足されている
 */
export type Omen = 'peek' | 'extra' | 'nav' | 'owner' | 'creep' | 'steps' | 'breath' | 'clipboard';

const done = new Set<Omen>();
onFreshStart(() => { done.clear(); });

/** いま起こしてよければ、起きたことにして true を返す。ほかの異変との間は演出係（lib/director.ts）に任せる。soon なら、間を空けずに起こす */
export function claimOmen(omen: Omen, soon = false, now = performance.now()) {
  if (done.has(omen)) return false;
  if (soon) director.note('plain', now);
  else if (!director.claim('plain', now)) return false;
  done.add(omen);
  return true;
}

/** このページを開いた時刻 */
export const arrivedAt = () => new Date(performance.timeOrigin).toTimeString().slice(0, 5);
