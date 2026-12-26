import { useRef, type FC, type MouseEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { soundFX } from '../../../lib/sound';
import { thanksWords } from '../ThanksTitle';
import { WorldCanvas, type Pen } from '../WorldCanvas';

/** 弾が届くまで・砕けた字が、ひとりでに戻るまで・助けが来る合図になる数・戻る速さ（秒） */
const [FLY, HEAL, CALL, JOIN] = [0.17, 3.2, 3, 0.55];
interface Bit { hx: number; hy: number; x: number; y: number; vx: number; vy: number; s: number; fire: boolean }
interface Letter { broken: number; heal: number; bits: Bit[] }
interface Shot { from: [number, number]; letter: number; at: number }

/** 三角の小さな機体。向きは a（上が 0） */
function ship(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, s: number, tint: string) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = tint; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.62, s * 0.62); ctx.lineTo(0, s * 0.3); ctx.lineTo(-s * 0.62, s * 0.62); ctx.fill();
  ctx.fillRect(-s * 0.95, s * 0.2, s * 0.22, s * 0.5); ctx.fillRect(s * 0.73, s * 0.2, s * 0.22, s * 0.5);
  ctx.restore();
}

/**
 * お礼の一文。字に触れると、下から小さな機体が撃って、字が方形に砕ける（しばらくすると、集まって戻る）。
 * 三つ砕くと、よそから五つの機体が助けに来て、いっしょに残りをぜんぶ撃ち、最後に、みんなで字を組み直していく
 */
export const NierLetters: FC<{ locale: Locale }> = ({ locale }) => {
  const box = useRef<HTMLButtonElement>(null), letters = useRef<Letter[]>([]), shots = useRef<Shot[]>([]), clock = useRef(0), hits = useRef(0), party = useRef({ at: -1, next: 0, over: false }), mine = useRef({ x: -1, seen: 0 });
  const cells = () => [...box.current!.querySelectorAll<HTMLElement>('[data-l]')];
  const place = (i: number) => { const el = cells()[i], home = box.current!.closest('section')!.getBoundingClientRect(), at = el.getBoundingClientRect(); return { x: at.left - home.left, y: at.top - home.top, w: at.width, h: at.height }; };
  const alive = () => cells().map((_, i) => i).filter(i => !letters.current[i]?.broken && !shots.current.some(s => s.letter === i));
  const fire = (letter: number, from: [number, number]) => { shots.current.push({ from, letter, at: clock.current }); };
  const home = (w: number, h: number): [number, number] => [mine.current.x < 0 ? w / 2 : mine.current.x, h * 0.8];

  const press = (event: MouseEvent<HTMLElement>) => {
    const area = box.current!.closest('section')!, left = alive(), hit = (event.target as HTMLElement).closest<HTMLElement>('[data-l]'), i = event.detail && hit ? +hit.dataset.l! : left[0];
    if (i === undefined || !left.includes(i) || party.current.at >= 0) return;
    if (event.detail) mine.current.x = event.clientX - area.getBoundingClientRect().left;
    mine.current.seen = clock.current;
    fire(i, home(area.clientWidth, area.clientHeight));
    soundFX.playBlip(700);
  };
  const smash = (i: number) => {
    const at = place(i), s = Math.max(4, Math.round(at.h / 9)), bits: Bit[] = [];
    for (let y = 0; y < at.h * 0.82; y += s) for (let x = 0; x < at.w * 0.94; x += s) {
      if ((x / s * 7 + y / s * 3 + i) % 5 < 2) continue;
      const a = Math.atan2(y - at.h / 2, x - at.w / 2) + ((x * 13 + y * 7) % 10 - 5) * 0.09, fast = 60 + (x * 31 + y * 17 + i * 11) % 190;
      bits.push({ hx: at.x + x, hy: at.y + at.h * 0.1 + y, x: at.x + x, y: at.y + at.h * 0.1 + y, vx: Math.cos(a) * fast, vy: Math.sin(a) * fast - 30, s: s * (0.45 + ((x + y * 3) % 7) * 0.08), fire: (x + y * 5 + i) % 9 < 1 });
    }
    letters.current[i] = { broken: clock.current || 0.001, heal: clock.current + HEAL, bits };
    cells()[i].dataset.gone = '';
    if (party.current.at < 0 && ++hits.current >= Math.min(CALL, cells().length >> 1)) { party.current = { at: clock.current + 0.4, next: clock.current + 1.15, over: false }; letters.current.forEach(one => { if (one) one.heal = 1e9; }); }
  };

  const draw = ({ ctx, w, h, t, dt, pointer }: Pen) => {
    clock.current = t;
    const crew = party.current, since = crew.at >= 0 ? t - crew.at : -1, left = alive(), leaving = crew.at >= 0 && (crew.over || (!left.length && !shots.current.length));
    if (pointer.inside && mine.current.seen) mine.current.x += (pointer.x - mine.current.x) * Math.min(1, dt * 9);
    const [mx, my] = home(w, h), size = Math.max(11, Math.min(w, h) * 0.017);
    // 助けに来た機体は、左右から入り、下に弧を描いて並ぶ
    const friends = since < 0 ? [] : [0, 1, 2, 3, 4].map((i): [number, number, number] => { const k = Math.min(1, Math.max(0, (since - i * 0.09) / 0.6)), go = 1 - (1 - k) ** 3, a = Math.PI * (0.14 + 0.18 * i), side = i % 2 ? 1 : 0; return [(side ? w + 60 : -60) * (1 - go) + (w / 2 - Math.cos(a) * w * 0.3) * go, h * 0.95 * (1 - go) + (h * 0.62 + Math.sin(a) * h * 0.2) * go + Math.sin(t * 2.4 + i) * 5, (0.5 - (0.14 + 0.18 * i)) * -0.9]; });
    if (since > 0 && !crew.over && t > crew.next && left.length) { crew.next = t + Math.max(0.05, 0.9 / cells().length); const i = left[(left.length * 7) % left.length], [x, y] = friends[Math.floor(t * 20) % 5]; fire(i, [x, y]); }
    shots.current = shots.current.filter(shot => {
      const k = (t - shot.at) / FLY;
      if (k >= 1) { smash(shot.letter); return false; }
      const at = place(shot.letter), [tx, ty] = [at.x + at.w / 2, at.y + at.h / 2];
      for (let n = 0; n < 3; n++) { const q = Math.max(0, k - n * 0.16), r = size * 0.24; ctx.fillStyle = '#ce664f'; ctx.fillRect(shot.from[0] + (tx - shot.from[0]) * q - r, shot.from[1] - size + (ty - shot.from[1] + size) * q - r, r * 2, r * 2); }
      return true;
    });
    // ぜんぶ砕けたら、撃つのをやめて、頭から順に組み直す
    if (leaving && !crew.over) { crew.over = true; letters.current.forEach((one, i) => { if (one) one.heal = t + 0.7 + i * 0.07; }); }
    letters.current.forEach((one, i) => {
      if (!one?.broken) return;
      const back = Math.min(1, Math.max(0, (t - one.heal) / JOIN)), pull = back * back * (3 - 2 * back), slow = Math.exp(-dt * 2.6);
      for (const bit of one.bits) {
        bit.x += bit.vx * dt; bit.y += bit.vy * dt; bit.vx *= slow; bit.vy *= slow;
        ctx.fillStyle = bit.fire && t - one.broken < 0.5 ? '#ce664f' : '#45413a';
        ctx.fillRect(bit.x + (bit.hx - bit.x) * pull, bit.y + (bit.hy - bit.y) * pull, bit.s, bit.s);
      }
      if (back >= 1) { one.broken = 0; one.bits = []; delete cells()[i]?.dataset.gone; }
    });
    if (since > 0) for (const [i, [x, y, a]] of friends.entries()) ship(ctx, x, y, a, size * 0.9, i % 2 ? '#8d8674' : '#5d5849');
    if (mine.current.seen && (since >= 0 || t - mine.current.seen < 5)) ship(ctx, mx, my, 0, size, '#45413a');
    if (leaving && letters.current.every(one => !one?.broken)) { party.current = { at: -1, next: 0, over: false }; hits.current = 0; }
  };
  let n = 0;
  return (
    <>
      <h2 className="ni-heading"><button type="button" ref={box} className="ni-letters" data-quiet onClick={press}>
        {thanksWords(locale).map(part => <span key={part} data-word={part}><span className="sr-only">{part}</span>{[...part].map((letter, i) => <span key={i} data-l={letter === ' ' ? undefined : n++} aria-hidden="true">{letter === ' ' ? '\u00a0' : letter}</span>)}</span>)}
      </button></h2>
      <WorldCanvas draw={draw} game className="ni-shots" />
    </>
  );
};
