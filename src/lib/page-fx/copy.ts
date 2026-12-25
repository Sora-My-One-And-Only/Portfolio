import { inSight, partsOf } from './blocks';

/** 写しの中の、動く画布（うさぎなど）には中身がないので、いまの絵を写す */
function inkOver(from: HTMLElement, to: HTMLElement) {
  const originals = from.querySelectorAll('canvas');
  to.querySelectorAll('canvas').forEach((canvas, i) => {
    try { if (originals[i].width) canvas.getContext('2d')?.drawImage(originals[i], 0, 0); } catch { /* 写せない絵は、空のままでよい */ }
  });
}

/**
 * いま見えている画面を、そっくりそのまま写したものを作る。裂けたり、ずれたりするのは写しのほうで、本物には触れない。
 * piece が header なら、ヘッダーだけ。body なら、ヘッダーのほかぜんぶ（2 階層目には、写すヘッダーがない）。
 * 戻り値の settle は、画面に入れたあとに呼ぶ（スクロールの位置は、入れるまで効かないため）。
 */
export function copyScreen(root: HTMLElement, piece: 'header' | 'body') {
  const copy = root.cloneNode(false) as HTMLElement;
  copy.removeAttribute('id');
  copy.classList.add('omote-page-fx__copy');
  const sheet = root.querySelector<HTMLElement>('.omote-sheet');
  // 表紙が少しだけ見えていることもある。抜けていると、そこだけ白く空いて、写しだと分かってしまう。
  const cover = root.querySelector<HTMLElement>('#logo-stage');
  const isHeader = (part: HTMLElement) => !sheet && getComputedStyle(part).position === 'fixed';
  const parts = [...(sheet || !cover ? [] : [cover]), ...partsOf(root)].filter(part => inSight(part) && isHeader(part) === (piece === 'header'));
  const pairs = parts.map(part => {
    const twin = part.cloneNode(true) as HTMLElement;
    twin.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
    if (getComputedStyle(part).position !== 'fixed') {
      const { left, top, width, height } = part.getBoundingClientRect();
      const frame = document.createElement('div');
      Object.assign(frame.style, { position: 'absolute', left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
      twin.style.cssText += `;height:${height}px;margin:0;content-visibility:visible`;
      frame.append(twin);
      copy.append(frame);
    } else copy.append(twin);
    return [part, twin] as const;
  });
  return {
    copy, empty: !parts.length,
    settle() {
      for (const [part, twin] of pairs) {
        twin.scrollTop = part.scrollTop;
        inkOver(part, twin);
      }
    },
  };
}
