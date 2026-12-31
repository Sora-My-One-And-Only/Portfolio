import { type Look, sheet, skyline, TURN } from './view';

const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'];
/** 去る章が、カメラの下をくぐって消える角度と、着く章の文字が、見え始めて、くっきりする角度（ラジアン）。遠くにいる間は、手前の木の上に、文字だけが重なってしまうので、見せない */
const GONE = [-0.10, -0.19], NEAR = [0.39, 0.31];
/** 部品の、章の枠（.fr-view）の中での四角（px）。回っている間も、動かす前の場所を返す */
export function seatIn(one: HTMLElement | null, root: HTMLElement | null) { if (!one || !root) return null; let [x, y, at]: [number, number, HTMLElement | null] = [0, 0, one]; while (at && at !== root) { x += at.offsetLeft; y += at.offsetTop; at = at.offsetParent as HTMLElement | null; } return at && one.offsetWidth > 2 ? { x, y, w: one.offsetWidth, h: one.offsetHeight } : null; }
/**
 * 島に立っている文章を、筒と一緒に回す。章の中の、data-ply の付いた層が、それぞれの立っている地面（値が、章の線から奥への離れ。m）を支えに、手前へ回ってくる。
 * 地平線の向こうにある間は、地平線より下を切り取る
 */
export function plies(look: Look) {
  let H = 0; const { turn, line } = skyline(look), was = IDS.map(() => '');
  const write = (one: HTMLElement, name: string, value: string) => { if (one.style.getPropertyValue(name) !== value) one.style.setProperty(name, value); };
  return {
    set(p: number, high: number) {
      if (high !== H) { H = high; was.fill(''); } const views = IDS.map(id => document.querySelector<HTMLElement>(`#${id} .fr-view`));
      views.forEach((view, i) => {
        if (!view) return; const angle = (i - p) * TURN, on = angle > GONE[1] && angle < NEAR[0], rest = Math.abs(angle) < 0.0002, chapter = view.closest('section')!, now = on ? angle.toFixed(5) : 'off'; if (now === was[i] && view.dataset.set) return; was[i] = now; view.dataset.set = '1';
        chapter.toggleAttribute('data-on', Math.abs(angle) < 0.09); chapter.toggleAttribute('data-off', !on); if (!on) { for (const ply of view.querySelectorAll<HTMLElement>('[data-ply]')) ply.style.transform = 'none'; return; }
        const { unit, far } = sheet(look, H); write(view, 'perspective', `${(unit * far).toFixed(1)}px`); write(view, 'clip-path', angle > turn * 0.8 ? `inset(0 0 ${((1 + line) / 2 * H).toFixed(1)}px 0)` : 'none');
        const seen = angle < 0 ? 1 - Math.min(1, Math.max(0, (angle - GONE[0]) / (GONE[1] - GONE[0]))) : 1 - Math.min(1, Math.max(0, (angle - NEAR[1]) / (NEAR[0] - NEAR[1]))); write(view, '--seen', seen.toFixed(3)); write(view, '--over', Math.max(0, 1 - Math.abs(angle) / 0.07).toFixed(3));
        for (const ply of view.querySelectorAll<HTMLElement>('[data-ply]')) { const one = sheet(look, H, +ply.dataset.ply!); ply.style.transformOrigin = `50% ${(H / 2 - one.axis[0] * one.unit).toFixed(1)}px ${(one.axis[1] * one.unit).toFixed(1)}px`; ply.style.transform = rest ? 'none' : `rotateX(${angle.toFixed(5)}rad)`; }
      });
    },
    /** 章が縦に流れる版面へ替わったとき：付けたものを、ぜんぶ外す */
    clear() { was.fill(''); for (const id of IDS) { const chapter = document.getElementById(id), view = chapter?.querySelector<HTMLElement>('.fr-view'); if (!chapter || !view?.dataset.set) continue; delete view.dataset.set; chapter.removeAttribute('data-off'); chapter.setAttribute('data-on', ''); view.removeAttribute('style'); for (const ply of view.querySelectorAll<HTMLElement>('[data-ply]')) ply.removeAttribute('style'); } },
  };
}
