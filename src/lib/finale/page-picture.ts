/**
 * 名前を呼んだときの表紙を、1 枚の絵に写し取る。割れて飛んでいくかけらには、本物のページを貼れないため、この絵を貼る。
 * 写すのは、地の色・うさぎ・会話の枠と言葉・名前の欄だけ（ほとんど焦油に隠れ、すき間からのぞくだけなので、これで足りる）。
 */
const MOST_SCALE = 1.5;

/** 文字を、いま画面に出ているのと同じ所で折り返す */
function linesOf(node: Text) {
  const range = document.createRange();
  const lines: { text: string; box: DOMRect }[] = [];
  for (let i = 0; i < node.length; i++) {
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const box = range.getBoundingClientRect();
    if (!box.width) continue;
    const last = lines.at(-1);
    if (last && Math.abs(last.box.top - box.top) < 3) {
      last.text += node.data[i];
      last.box.width = Math.max(last.box.width, box.right - last.box.left);
    }
    else lines.push({ text: node.data[i], box });
  }
  return lines;
}

async function markPicture(svg: SVGSVGElement, width: number, height: number) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(width));
  copy.setAttribute('height', String(height));
  copy.style.color = getComputedStyle(svg).color;
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await image.decode();
  return image;
}

/** root の中の文字を、見えているとおりの場所に描く。描いた行の場所を返す */
export function paintWords(ctx: CanvasRenderingContext2D, root: HTMLElement) {
  const boxes: DOMRect[] = [];
  const words = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = words.nextNode() as Text | null; node; node = words.nextNode() as Text | null) {
    const parent = node.parentElement;
    if (!parent || !node.data.trim() || parent.closest('.sr-only, .invisible') || !parent.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) continue;
    const style = getComputedStyle(parent);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.fillStyle = style.color;
    ctx.textBaseline = 'middle';
    for (const { text, box } of linesOf(node)) {
      ctx.fillText(text, box.left, box.top + box.height / 2);
      boxes.push(box);
    }
  }
  return boxes;
}

export async function takePagePicture(stage: HTMLElement) {
  const [width, height] = [window.innerWidth, window.innerHeight];
  const scale = Math.min(MOST_SCALE, window.devicePixelRatio || 1);
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [Math.round(width * scale), Math.round(height * scale)];
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--c-bg').trim() || '#eceae4';
  ctx.fillRect(0, 0, width, height);
  for (const box of stage.querySelectorAll<HTMLElement>('.omote-talk, .omote-name > span')) {
    const { left, top, width: w, height: h } = box.getBoundingClientRect();
    ctx.strokeStyle = getComputedStyle(box).borderTopColor;
    ctx.strokeRect(left + 0.5, top + 0.5, w - 1, h - 1);
  }
  paintWords(ctx, stage);
  const mark = stage.querySelector<SVGSVGElement>('.omote-rabbit svg');
  if (mark) {
    const { left, top, width: w, height: h } = mark.getBoundingClientRect();
    try {
      ctx.drawImage(await markPicture(mark, w, h), left, top, w, h);
    } catch {
      // うさぎを写せなくても、ほかはそのまま使える。
    }
  }
  return canvas;
}
