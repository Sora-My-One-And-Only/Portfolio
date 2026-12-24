/** 裂け目に出てくる、別の項目を探す */
type Donor = () => HTMLElement | null;
interface Band { wrap: HTMLElement; clip: HTMLElement; rest: number; alien: boolean }

const RETUNE_MS = 95;
/** 写しに残すと、押したときの反応や、ほかの異変の対象として、二重に数えられてしまうもの */
const LAYERS = '.omote-torn, .omote-pencil, .omote-prod, .omote-back';
const strip = (copy: HTMLElement) => {
  copy.querySelectorAll(LAYERS).forEach(node => node.remove());
  for (const node of [copy, ...copy.querySelectorAll<HTMLElement>('*')]) {
    node.removeAttribute('id');
    for (const { name } of [...node.attributes]) if (name.startsWith('data-') && name !== 'data-stained' && name !== 'data-mosaic') node.removeAttribute(name);
    if (node instanceof HTMLImageElement) node.loading = 'eager';
  }
  copy.style.cssText = '';
  return copy;
};

/** 高さを count 本の帯に、ふぞろいに分ける（0〜1 の境目） */
export function cuts(count: number, random = Math.random) {
  const sizes = Array.from({ length: count }, () => 0.25 + random() ** 2 * 2);
  const all = sizes.reduce((sum, size) => sum + size, 0);
  let at = 0;
  return sizes.map(size => { const from = at; at += size / all; return [from, Math.min(1, at)] as const; });
}

/**
 * 項目を、写しを重ねた横の帯に分けて、信号の乱れのようにずらす。赤と青緑が左右へはみ出す。
 * もとの項目は、押せるまま・読み上げられるまま、見えなくするだけにする。
 */
export function createTear(item: HTMLElement, count: number) {
  const layer = document.createElement('span');
  layer.className = 'omote-torn';
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  let bands: Band[] = [];
  let edges = cuts(count);
  let [frame, timer] = [0, 0];

  const copyOf = (source: HTMLElement) => {
    const copy = strip(source.cloneNode(true) as HTMLElement);
    Object.assign(copy.style, { position: 'absolute', margin: '0', boxSizing: 'border-box', left: `${-item.clientLeft}px`, top: `${-item.clientTop}px`, width: `${item.offsetWidth}px`, height: `${item.offsetHeight}px`, minHeight: '0', transform: 'none', overflow: 'hidden' });
    // 隣とそろえた段組み（subgrid）は、写しでは効かない。いまの高さをそのまま書く。
    if (getComputedStyle(source).gridTemplateRows.startsWith('subgrid')) {
      copy.style.gridTemplateRows = [...source.children].filter(child => !child.matches(LAYERS)).map(child => `${(child as HTMLElement).offsetHeight}px`).join(' ');
    }
    return copy;
  };
  // 境目をちょうどの画素に置く。半端だと、帯の間に髪の毛ほどの線が見える。
  const edgeAt = (i: number, side: 0 | 1) => Math.round(edges[i][side] * item.clientHeight);
  const place = () => bands.forEach(({ clip }, i) => { clip.style.clipPath = `inset(${edgeAt(i, 0)}px -60px ${item.clientHeight - edgeAt(i, 1)}px -60px)`; });
  const shift = ({ wrap }: Band, by: number) => {
    wrap.style.transform = by ? `translateX(${by.toFixed(1)}px)` : '';
    // ぼかしのない影を左右に置くと、帯の中身の形のまま、色だけがずれて見える。
    const side = Math.max(-3.5, Math.min(3.5, by * 0.24));
    wrap.style.filter = Math.abs(by) > 0.8 ? `drop-shadow(${(-side).toFixed(1)}px 0 0 color-mix(in srgb, var(--glitch-red) 80%, transparent)) drop-shadow(${side.toFixed(1)}px 0 0 color-mix(in srgb, var(--glitch-cyan) 70%, transparent))` : '';
  };
  function build(donor?: Donor) {
    const other = bands.some(({ alien }) => alien) ? donor?.() : null;
    bands = edges.map((_, i) => {
      const [wrap, clip] = [document.createElement('span'), document.createElement('span')];
      const { rest = 0, alien = false } = bands[i] ?? {};
      wrap.append(clip);
      clip.append(copyOf(alien && other ? other : item));
      return { wrap, clip, rest, alien };
    });
    layer.replaceChildren(...bands.map(({ wrap }) => wrap));
    place();
    bands.forEach(band => shift(band, band.rest));
  }
  build();
  item.append(layer);
  item.dataset.torn = '';

  const settle = () => { place(); bands.forEach(band => shift(band, band.rest)); };
  return {
    /** at（0〜1 の高さ）のあたりを中心に、ms の間乱れる。force は px。終わったら onEnd */
    burst(at: number, force: number, ms: number, onEnd?: () => void) {
      cancelAnimationFrame(frame);
      const from = performance.now();
      let tuned = -1;
      const step = (now: number) => {
        const passed = now - from;
        if (passed >= ms) { settle(); onEnd?.(); return; }
        const turn = Math.floor(passed / RETUNE_MS);
        if (turn !== tuned) {
          tuned = turn;
          const swell = Math.sin(((passed + RETUNE_MS / 2) / ms) * Math.PI) ** 0.6;
          edges = edges.length > 1 ? cuts(edges.length) : edges;
          place();
          bands.forEach((band, i) => {
            const near = 1 - Math.min(1, Math.abs((edges[i][0] + edges[i][1]) / 2 - at) * 1.6);
            shift(band, band.rest + (Math.random() < 0.3 ? 0 : (Math.random() - 0.5) * 2) * force * swell * (0.25 + near));
          });
        }
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    },
    /** 帯を、ずれたまま残す。aliens 本には、別の項目が見える */
    leave(torn: number, force: number, aliens = 0, donor?: Donor) {
      const order = bands.map((_, i) => i).sort(() => Math.random() - 0.5);
      bands.forEach((band, i) => {
        const nth = order.indexOf(i);
        band.rest = nth < torn ? (Math.random() < 0.5 ? -1 : 1) * force * (0.5 + Math.random()) : 0;
        band.alien = nth < aliens;
      });
      build(donor);
    },
    /** スクロールの勢いだけ、いっとき横へ流れる */
    drag(by: number) {
      bands.forEach((band, i) => shift(band, band.rest + by * (i % 2 ? 1 : -0.7) * (0.4 + ((i * 37) % 10) / 10)));
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 140);
    },
    refresh: build,
    remove() {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      layer.remove();
      delete item.dataset.torn;
    },
  };
}
export type Tear = ReturnType<typeof createTear>;
