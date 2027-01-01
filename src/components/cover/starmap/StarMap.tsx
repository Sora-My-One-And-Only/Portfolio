import { useEffect, useImperativeHandle, useRef, useState, type FC, type KeyboardEvent, type MouseEvent, type PointerEvent, type Ref, type RefObject, type WheelEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { WORLD_COPY } from '../../../content/worlds';
import { useCurtain } from '../../../hooks/useCurtain';
import { modest } from '../../../lib/ident/device.js';
import { useLanding } from '../../../lib/passage/landing';
import { soundFX } from '../../../lib/sound';
import type { Place } from '../../../lib/worlds';
import { CLUSTERS, indexOf, SPOTS } from './places';
import { useStarMap } from './useStarMap';
import '../../../styles/cover-starmap.css';

const pictures = import.meta.glob<string>('../../../assets/emblems/{small,flat/small,scenes}/*.webp', { eager: true, import: 'default', query: '?url' });
const pictureOf = (id: Place, kind: 'small' | 'flat/small' | 'scenes') => pictures[`../../../assets/emblems/${kind}/${id}.webp`];
/**
 * 球の中に見せるのは、それぞれの世界のページの背景（scripts/shoot-scenes.mjs で写したもの）。ゲームの画像は使わない。
 * 標志は、入口で流れているのと同じ組（lib/ident/device.js）のものにする
 */
const picturesOf = () => SPOTS.map(({ id }) => ({ scene: pictureOf(id, 'scenes'), emblem: pictureOf(id, modest() ? 'flat/small' : 'small') }));

/** 標志が落ち着いてから、ボタンを出す（ミリ秒） */
const APPEARS_MS = 1500;
/** 入れずに残ったとき、はじめに戻すまで（ミリ秒） */
const RETURNS_MS = 1600;
/** ホイールで次の銀河へ回したあと、続けて回さない長さ（ミリ秒） */
const WHEEL_MS = 420;
/** これより動いたら、押したのではなく、回したことにする（px） */
const DRAGS = 7;

export interface StarMapControl { /** 銀河を外から見ている間か。真ん中の標志は、そのあいだ押せない */ open: () => boolean }

/**
 * 入口の標志の下で回っている銀河。押すと、いま中にいる宇宙から外へ引いていき、宇宙ぜんたいが 1 枚の薄い膜になって、立体の銀河の一部に溶ける。
 * 真ん中に、いつものサイトの銀河があり、そこから伸びた光の糸の先に、いくつもの銀河がまわりを囲んでいる。1 つの銀河には、行き先を 3〜4 つだけ入れる。
 * 行き先は、その世界の景色を閉じこめたガラスの球で、選ぶと、その中へ飛びこむ。
 * ドラッグ・ホイールか、奥の銀河を押すと、まわりを回って、その銀河が目の前に来る。奥の球を、じかに選んでもよい。
 * 下の端の戻るボタンか、Esc で、もとの宇宙の中へ戻る。
 * 標志だけを浮かべ、名前は書かない（読み上げにだけ、ゲームの名前を渡す）。
 * 指で触る画面では、1 度目で選び、もう 1 度押すと入る（小さな絵を、押しまちがえやすいため）。
 */
export const StarMap: FC<{
  locale: Locale;
  stage: RefObject<HTMLElement | null>;
  /** いま真ん中に見えている標志の行き先 */
  showing: Place | null;
  /** 真ん中の標志を、この行き先のものにして待たせる。null なら、また流れ始める */
  onPreview: (place: Place | null) => void;
  entering: boolean;
  onEnter: (place: Place, flight: Promise<void>) => Promise<void>;
  ref: Ref<StarMapControl>;
}> = ({ locale, stage, showing, onPreview, entering, onEnter, ref }) => {
  const t = WORLD_COPY[locale];
  const [root, canvas, icon, knob] = [useRef<HTMLDivElement>(null), useRef<HTMLCanvasElement>(null), useRef<HTMLCanvasElement>(null), useRef<HTMLButtonElement>(null)];
  const seats = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(false);
  const [images] = useState(picturesOf);
  const [origin, setOrigin] = useState(0);
  const [picked, setPicked] = useState<Place | null>(null);
  const [going, setGoing] = useState<Place | null>(null);
  const [settled, setSettled] = useState(false);
  const covered = useCurtain('mark');
  const flying = useLanding();
  const shown = settled && !covered && !flying && !entering;
  const landed = useRef<(() => void) | null>(null);
  useEffect(() => () => landed.current?.(), []);
  /** 指で触れて選んだ行き先。もう一度押したら入る */
  const touched = useRef<Place | null>(null);
  /** 押し始めた所と、回したかどうか */
  const grip = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null);
  const chosen = going ?? picked;
  const pointed = chosen ? indexOf(chosen) : -1;

  useEffect(() => {
    if (covered || flying) return;
    const timer = window.setTimeout(() => setSettled(true), APPEARS_MS);
    return () => window.clearTimeout(timer);
  }, [covered, flying]);

  const { pull, front, spread, life } = useStarMap({ open, picked: pointed, origin, diving: going !== null, aligned: going === showing }, images, {
    root, canvas, icon, stage, seats,
    onArrive() { landed.current?.(); },
  });

  /** となりの銀河を、目の前へ回す */
  const rounds = CLUSTERS.length - 1;
  const turn = (by: number) => { front.current = ((front.current - 1 + by + rounds) % rounds) + 1; };
  /** その行き先のある銀河を、目の前へ回す（真ん中の銀河は、いつも見えている） */
  const face = (place: Place) => { front.current = SPOTS[indexOf(place)].home || front.current; };
  const wheeled = useRef(0);

  function pick(next: Place | null) {
    if (next === picked || going) return;
    setPicked(next);
    if (!next) return;
    onPreview(next);
  }
  // A fast pass or an immediate click should not add the first few
  // milliseconds of a hover sound to the downbeat of the entrance.
  useEffect(() => {
    if (!open || !picked || going) return;
    const timer = window.setTimeout(() => {
      const box = seats.current[indexOf(picked)]?.getBoundingClientRect();
      soundFX.gate.focus(picked, box ? (box.left * 2 + box.width) / window.innerWidth - 1 : 0);
    }, 65);
    return () => window.clearTimeout(timer);
  }, [open, picked, going]);
  function unfold(byKey: boolean) {
    const from = showing ?? 'sora';
    setOrigin(indexOf(from));
    onPreview(from);
    face(from);
    setOpen(true);
    soundFX.playMap('open');
    if (byKey) requestAnimationFrame(() => seats.current[indexOf(from)]?.focus());
  }
  function fold(byKey = false) {
    if (going) return;
    // 眺めていた行き先があれば、その標志の宇宙へ戻る
    if (picked) setOrigin(indexOf(picked));
    setOpen(false);
    setPicked(null);
    touched.current = null;
    soundFX.playMap('close');
    // 開いている間は押せなくしてあるので、描き直しを待ってから、焦点を戻す
    if (byKey) requestAnimationFrame(() => knob.current?.focus());
  }
  // 戻りきるまで、標志を待たせておく。流れると、小さくなっていた標志と、別のものになるため
  useEffect(() => {
    soundFX.setMapOpen(open);
    if (open || entering) return;
    const timer = window.setTimeout(() => onPreview(null), RETURNS_MS);
    return () => window.clearTimeout(timer);
  }, [open, entering]);
  async function go(place: Place) {
    if (going || landed.current || entering) return;
    setPicked(place);
    setGoing(place);
    soundFX.playMap('set');
    const flight = new Promise<void>(resolve => { landed.current = resolve; });
    try {
      await onEnter(place, flight);
    } finally {
      landed.current = null;
      if (root.current) {
        setGoing(null);
        setOpen(false);
        setPicked(null);
        touched.current = null;
      }
    }
  }

  useImperativeHandle(ref, () => ({ open: () => open }));

  function onKeyDown(event: KeyboardEvent) {
    if (!open || going) return;
    if (event.key === 'Escape') { event.preventDefault(); fold(true); return; }
    const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!way) return;
    event.preventDefault();
    const from = pointed < 0 ? origin : pointed;
    seats.current[(from + way + SPOTS.length) % SPOTS.length]?.focus();
  }
  // どこにも焦点がなくても、Esc で戻れるようにする
  useEffect(() => {
    if (!open) return;
    const onEscape = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape' && !event.defaultPrevented) fold(); };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  });

  // 標志の上から始めても回せるように、画面ぜんたいで受ける
  const drag = {
    onPointerDown(event: PointerEvent) {
      if (!open || going || event.button) return;
      grip.current = { x: event.clientX, y: event.clientY, id: event.pointerId, moved: false };
    },
    onPointerMove(event: PointerEvent) {
      const from = grip.current;
      if (!from || from.id !== event.pointerId) return;
      const [x, y] = [event.clientX - from.x, event.clientY - from.y];
      if (!from.moved && Math.hypot(x, y) < DRAGS) return;
      if (!from.moved) { from.moved = true; root.current?.setPointerCapture(event.pointerId); pick(null); }
      Object.assign(pull.current, { x: pull.current.x + x, y: pull.current.y + y, held: true });
      Object.assign(from, { x: event.clientX, y: event.clientY });
    },
    onPointerUp() { pull.current.held = false; const from = grip.current; window.setTimeout(() => { if (grip.current === from) grip.current = null; }); },
    onWheel(event: WheelEvent) {
      if (!open || going || Math.abs(event.deltaY) + Math.abs(event.deltaX) < 8 || event.timeStamp - wheeled.current < WHEEL_MS) return;
      wheeled.current = event.timeStamp;
      pick(null);
      turn(event.deltaY + event.deltaX > 0 ? 1 : -1);
    },
    // 球のない所を押したら、そこに見えている銀河を、目の前へ回す
    onClick(event: MouseEvent) {
      if (!open || going || grip.current?.moved || (event.target as Element).closest('button')) return;
      const hit = spread.current.map((one, i) => ({ ...one, i })).filter(one => one.i && Math.hypot(event.clientX - one.x, (event.clientY - one.y) * 1.5) < one.radius).sort((a, b) => a.deep - b.deep)[0];
      if (hit) front.current = hit.i;
    },
    onPointerCancel() { pull.current.held = false; grip.current = null; },
  };

  return (
    <div ref={root} className="starmap" data-open={open || undefined} data-going={going !== null || undefined} onKeyDown={onKeyDown} {...drag}>
      <canvas key={life} ref={canvas} className="starmap-sky" aria-hidden="true" />
      <div role="group" aria-label={t.chart} inert={!open || going !== null}>
        {SPOTS.map(({ id, name }, i) => (
          <button
            key={id} type="button" className="starmap-seat" ref={seat => { seats.current[i] = seat; }}
            data-picked={i === pointed || undefined} data-dim={(pointed >= 0 && i !== pointed) || undefined} aria-label={t.enter(name)}
            onPointerEnter={event => { if (event.pointerType === 'mouse' && !grip.current?.moved) pick(id); }}
            onPointerLeave={event => { if (event.pointerType === 'mouse' && !event.currentTarget.matches(':focus-visible')) pick(null); }}
            onFocus={event => { if (event.currentTarget.matches(':focus-visible')) { face(id); pick(id); } }}
            onPointerDown={event => { if (event.pointerType === 'mouse') touched.current = id; }}
            onClick={event => {
              if (grip.current?.moved) return;
              if (event.detail && touched.current !== id) { touched.current = id; face(id); pick(id); } else go(id);
            }}
          >
            {settled && <img className="starmap-view" src={images[i].scene} alt="" width={512} height={384} draggable={false} decoding="async" />}
            {settled && <img src={images[i].emblem} alt="" width={192} height={192} draggable={false} decoding="async" />}
          </button>
        ))}
      </div>
      <button
        ref={knob} type="button" className="starmap-knob" data-shown={shown || undefined} aria-label={t.chart} title={t.chart} aria-expanded={open}
        disabled={!shown || open} onClick={event => unfold(!event.detail)}
      >
        <canvas ref={icon} aria-hidden="true" />
      </button>
      <button type="button" className="starmap-back" aria-label={t.close} title={t.close} disabled={!open || going !== null} onClick={event => fold(!event.detail)} />
    </div>
  );
};
