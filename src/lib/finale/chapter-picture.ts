import { paintWords } from './page-picture';

/**
 * 表紙のほかの章（自己紹介・作品・ゲーム分析・連絡先）を、章ごとに 1 枚の絵へ写し取る。
 * 割れて黒い穴へ吸い込まれるかけらに貼る（形は shatter.ts の breakChapter）。写すのは、地の色・枠線・写真・文字。
 */
export interface ChapterPicture {
  canvas: HTMLCanvasElement;
  /** 画面での大きさ（px） */
  width: number;
  height: number;
  /** 文字や写真のある所（px）。何もない所は、かけらにしない */
  marks: DOMRect[];
}

/** 1 枚の絵の、いちばん多い画素数。飛んでいる間しか見えないので、これで足りる */
const MOST_PIXELS = 1.6e6;
const MOST_SCALE = 1.5;
const CLEAR = 'rgba(0, 0, 0, 0)';

/** 写真を、いま見えているのと同じ切り取り方（object-fit）で描く */
function paintPhoto(ctx: CanvasRenderingContext2D, image: HTMLImageElement, { left, top, width, height }: DOMRect) {
  if (!image.complete || !image.naturalWidth) return;
  const fit = getComputedStyle(image).objectFit === 'contain' ? Math.min : Math.max;
  const scale = fit(width / image.naturalWidth, height / image.naturalHeight);
  const [w, h] = [image.naturalWidth * scale, image.naturalHeight * scale];
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, width, height);
  ctx.clip();
  ctx.drawImage(image, left + (width - w) / 2, top + (height - h) / 2, w, h);
  ctx.restore();
}

function paintBox(ctx: CanvasRenderingContext2D, element: HTMLElement, box: DOMRect) {
  const style = getComputedStyle(element);
  const { left, top, right, bottom, width, height } = box;
  // 黒塗りは、背景の色ではなく、1 色のグラデーションで塗ってある。
  const spilled = element.matches('.omote-spill') ? style.getPropertyValue('--omote-bar').trim() : '';
  const fill = spilled || style.backgroundColor;
  if (fill !== CLEAR) {
    ctx.fillStyle = fill;
    ctx.fillRect(left, top, width, height);
  }
  for (const [side, x, y, w, h] of [['Top', left, top, width, 1], ['Bottom', left, bottom - 1, width, 1], ['Left', left, top, 1, height], ['Right', right - 1, top, 1, height]] as const) {
    if (!parseFloat(style[`border${side}Width`])) continue;
    ctx.fillStyle = style[`border${side}Color`];
    ctx.fillRect(x, y, w, h);
  }
}

function takeChapter(section: HTMLElement, back: string): ChapterPicture | null {
  const area = section.getBoundingClientRect();
  const { width, height } = area;
  if (!width || !height) return null;
  const scale = Math.min(MOST_SCALE, window.devicePixelRatio || 1, Math.sqrt(MOST_PIXELS / (width * height)));
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [Math.round(width * scale), Math.round(height * scale)];
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = back;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, -area.left * scale, -area.top * scale);
  const marks: DOMRect[] = [];
  for (const element of section.querySelectorAll<HTMLElement>('*')) {
    if (!(element instanceof HTMLElement) || !element.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) continue;
    const box = element.getBoundingClientRect();
    if (box.width < 2 && box.height < 2) continue;
    ctx.globalAlpha = Number(getComputedStyle(element).opacity);
    if (element instanceof HTMLImageElement) {
      paintPhoto(ctx, element, box);
      marks.push(box);
    } else paintBox(ctx, element, box);
  }
  ctx.globalAlpha = 1;
  marks.push(...paintWords(ctx, section));
  return { canvas, width, height, marks: marks.map(mark => new DOMRect(mark.left - area.left, mark.top - area.top, mark.width, mark.height)) };
}

/**
 * 名前を呼んだあとは、表紙のほかは隠してある（OmotePage の locked）。写す間だけ見える並びに戻し、画面に出る前にまた隠す。
 * まとめて写すと画面が止まるので、1 章ずつ、間を空けて写す。
 */
export async function takeChapterPictures(cover: HTMLElement, signal: AbortSignal) {
  const taken: ChapterPicture[] = [];
  const sections = [...cover.parentElement?.querySelectorAll<HTMLElement>('section:not(#logo-stage, #ending)') ?? []];
  const back = getComputedStyle(document.documentElement).getPropertyValue('--c-bg').trim() || '#eceae4';
  for (const section of sections) {
    await new Promise((done) => { window.setTimeout(done, 120); });
    if (signal.aborted) break;
    const shut = section.closest<HTMLElement>('[hidden]');
    if (shut) shut.hidden = false;
    try {
      const picture = takeChapter(section, back);
      if (picture) taken.push(picture);
    } finally {
      if (shut) shut.hidden = true;
    }
  }
  return taken;
}
