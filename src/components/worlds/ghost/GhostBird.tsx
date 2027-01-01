import { useEffect, useRef, type FC } from 'react';
import { wind } from '../../../lib/ghost/wind';
import { soundFX } from '../../../lib/sound';

/** とまる所。章の順に、物の選び方と、その中の場所（割合） */
const PERCHES = [['.gh-kake', 0.86, 0], ['.gh-stage', 0.44, 0.005], ['.gh-rope', 0.03, 0], ['.gh-fumi', 0.9, 0.004], ['.gh-tree', 0.3, 0.36]] as const;
const SIZE = 110;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function drawBird(ctx: CanvasRenderingContext2D, flap: number, tilt: number, look: number) {
  ctx.clearRect(0, 0, SIZE * 2, SIZE * 2);
  ctx.save();
  ctx.scale(2, 2);
  ctx.translate(SIZE / 2, SIZE * 0.6);
  ctx.scale(look, 1);
  ctx.rotate(tilt);
  const gold = ctx.createLinearGradient(0, -20, 0, 18);
  gold.addColorStop(0, '#f0c14e'); gold.addColorStop(1, '#a86f10');
  ctx.fillStyle = gold;
  // 尾・体・頭・くちばし
  ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-33, 7); ctx.lineTo(-31, 11); ctx.lineTo(-6, 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, 2); ctx.quadraticCurveTo(-6, -13, 9, -13); ctx.quadraticCurveTo(20, -14, 19, -4); ctx.quadraticCurveTo(15, 12, -3, 11); ctx.quadraticCurveTo(-11, 10, -14, 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, -11, 7.6, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b4209';
  ctx.beginPath(); ctx.moveTo(20.4, -13); ctx.lineTo(28, -9.6); ctx.lineTo(20.4, -8.4); ctx.fill();
  ctx.fillStyle = '#1b1306';
  ctx.beginPath(); ctx.arc(16.4, -12.4, 1.3, 0, 7); ctx.fill();
  // 翼。たたんでいるときは、背中に沿う
  ctx.fillStyle = '#c98f22';
  ctx.beginPath();
  if (flap < -1) { ctx.moveTo(8, -7); ctx.quadraticCurveTo(-8, -10, -23, 5); ctx.quadraticCurveTo(-6, 9, 8, 1); }
  else { ctx.moveTo(9, -6); ctx.quadraticCurveTo(0, -20 * flap - 8, -16, -36 * flap); ctx.quadraticCurveTo(-18, -14 * flap, -10, 2); }
  ctx.fill();
  ctx.restore();
}

/** 金の鳥：掛け軸の上にとまっていて、近づくと、次の章の、どこかへ飛んでいく。最後の木まで追いかけて、そっと触れると、葉を散らして、空へ上がる */
export const GhostBird: FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext('2d')!;
    let perch = calm ? PERCHES.length - 1 : 0, away = 0, begun = 0, from: [number, number] = [0, 0], raf = 0, last = 0, look = -1, gone = false;
    let pastFlap = NaN, pastTilt = NaN, pastLook = NaN;
    const mouse = { x: -999, y: -999 };
    const startle = (now: number, x: number, y: number) => { [begun, from] = [now, [x, y]]; away = 1; look = mouse.x > x ? -1 : 1; soundFX.playBlip(980); };
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      const dt = (now - last) / 1000;
      last = now;
      const [name, fx, fy] = PERCHES[perch], box = document.querySelector(name)?.getBoundingClientRect();
      if (!box || gone || (!away && (box.bottom < -60 || box.top > innerHeight + 200))) { canvas.style.visibility = 'hidden'; return; }
      canvas.style.visibility = '';
      let x = box.left + box.width * fx, y = box.top + box.height * fy, flap = -2, tilt = 0;
      if (away) {
        // 弧を描いて、下の章のほうへ飛び去る（最後に触れたときは、空へ）
        const t = (now - begun) / 1000, up = perch === PERCHES.length - 1;
        x = from[0] + look * (60 * t + 330 * t * t); y = from[1] - 150 * Math.sin(Math.min(1, t * 1.1) * 2.4) + (up ? -420 : 520) * t * t;
        flap = Math.sin(now / 38); tilt = up ? -0.5 : 0.14 * t;
        if (t > 1.25) { away = 0; if (up) gone = true; else perch++; }
      } else {
        const beat = Math.sin(now / 900 + perch);
        tilt = beat > 0.93 ? 0.34 : 0;
        if (beat < -0.97 && dt < 0.1) look = Math.sin(now / 4000) > 0 ? 1 : -1;
        if (perch < PERCHES.length - 1 && Math.hypot(mouse.x - x, mouse.y - y + 16) < 92) startle(now, x, y);
      }
      canvas.style.transform = `translate(${(x - SIZE / 2).toFixed(1)}px, ${(y - SIZE * 0.72).toFixed(1)}px)`;
      if (flap !== pastFlap || tilt !== pastTilt || look !== pastLook) {
        drawBird(ctx, flap, tilt, look);
        pastFlap = flap; pastTilt = tilt; pastLook = look;
      }
    };
    const move = (event: PointerEvent) => { mouse.x = event.clientX; mouse.y = event.clientY; };
    const press = (event: PointerEvent) => {
      move(event);
      if (perch !== PERCHES.length - 1 || away || gone) return;
      const box = canvas.getBoundingClientRect();
      if (Math.hypot(event.clientX - box.left - SIZE / 2, event.clientY - box.top - SIZE * 0.55) > 44) return;
      event.stopPropagation();
      startle(performance.now(), box.left + SIZE / 2, box.top + SIZE * 0.72);
      wind.gust(3);
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', press, true);
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('pointerdown', press, true); };
  }, []);

  return <canvas ref={ref} className="gh-bird" width={SIZE * 2} height={SIZE * 2} aria-hidden="true" />;
};
