import { useEffect, useRef, type FC } from 'react';
import { useInView } from 'motion/react';

/** 粗いドットから、だんだん細かくなって、もとの絵になる。数字は横のドット数 */
const STEPS = [20, 36, 64, 120, 240];
const STEP_MS = 110;

/** 絵を裏で開いておく。画布に描く瞬間に開くと、1 枚ごとに 0.02 秒ほど、画面が止まる（棚には、一度に何枚も並ぶ） */
async function open(src: string) {
  try {
    return await createImageBitmap(await (await fetch(src)).blob());
  } catch {
    // ファイルから直に開いたページでは、fetch で読めない
    const image = Object.assign(new Image(), { src });
    await image.decode();
    return image;
  }
}

/** ドットの粗い絵が、見えてくると、細かくなって現れる。coarse を渡すと、指すまでは、その粗さのままにする。focus は、絵の主役がいる所（object-position と同じ書き方） */
export const PixelImage: FC<{ src: string; focus: string; coarse?: number }> = ({ src, focus, coarse }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });

  useEffect(() => {
    if (!seen) return;
    const canvas = ref.current!;
    const pen = canvas.getContext('2d')!;
    let [timer, left] = [0, false];
    const [along, down] = focus.split(' ').map(part => parseFloat(part) / 100);
    const draw = (image: ImageBitmap | HTMLImageElement, across: number) => {
      const ratio = canvas.clientHeight / Math.max(1, canvas.clientWidth);
      canvas.width = across;
      canvas.height = Math.max(1, Math.round(across * ratio));
      const scale = Math.max(canvas.width / image.width, canvas.height / image.height);
      const [w, h] = [image.width * scale, image.height * scale];
      pen.drawImage(image, (canvas.width - w) * along, (canvas.height - h) * (down ?? 0.5), w, h);
    };
    void open(src).then(image => {
      if (left) return;
      if (coarse) return draw(image, coarse);
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const last = Math.min(1600, Math.round(canvas.clientWidth * (devicePixelRatio || 1)));
      const steps = [...(calm ? [] : STEPS), last];
      const next = (i: number) => {
        draw(image, steps[i]);
        canvas.dataset.sharp = String(i === steps.length - 1);
        if (i < steps.length - 1) timer = window.setTimeout(next, STEP_MS, i + 1);
      };
      next(0);
    }).catch(() => {});
    return () => { left = true; window.clearTimeout(timer); };
  }, [src, focus, coarse, seen]);

  return <canvas ref={ref} aria-hidden="true" className="wl-image" />;
};
