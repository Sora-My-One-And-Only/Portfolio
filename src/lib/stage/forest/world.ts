import { type Object3D, type PerspectiveCamera, Vector3 } from 'three';
import type { ForestWord } from '../../../content/world-words/forest';
import { moment } from '../../forest/clock';
import { ahead } from '../../forest/crossing';
import { leaf as turn } from '../../forest/cover';
import { type Egg, HOLDS, onTouch, say, WIDE } from '../../forest/link';
import { plies, seatIn } from '../../forest/plies';
import { COVER, fitted, groundAt, type Look, LOOK, R, SHORE, TURN } from '../../forest/view';
import type { Staged } from '../../scene/runner';
import { journey, rest } from '../journey';
import { clamp } from '../maths';
import { type Turn, plays } from '../plays';
import { practice } from '../practice';
import { box, lay, seenAt, type View } from '../views';
import { beach } from './beach';
import { camp, SHAKEN } from './camp';
import { cast } from './cast';
import { lightAt, seasonAt } from './days';
import { dock } from './dock';
import { greens } from './foliage';
import { ground } from './ground';
import { grove } from './grove';
import { hall } from './hall';
import { chapterAt } from './land';
import { lawn } from './lawn';
import { looks } from './looks';
import { meadow } from './meadow';
import { PLANTS } from './plan';
import { plaza } from './plaza';
import { type Beat, type Scene, type Seat, slot } from './set';
import { sky } from './sky';
import { send, type Spot, theatre } from './theatre';
import { way } from './way';

const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'], LAST = 5;
/** 狭い版面で、島が見える帯：まんなかから帯の端までに見せる長さと、カメラの横の場所（m） */
const BANDS: [need: number, side: number][] = [[COVER.need, COVER.side], [3.7, 6.35], [3.6, 0], [4.0, 0], [3.9, 1.6], [4.3, 0]], /** 帯が見えてきたとき、島が、これだけ奥から回ってくる（章と章の間を 1 とする）。かける時間（秒） */ ROLL = 0.24, COME = 1.15;
const EGGS: Record<Egg, Turn<ForestWord>> = {
  hive: { long: 11.6, lines: [['wasp', 0.45, 1.75], ['sting', 8.6, 11.4]], still: [9.4, 3.2], chapter: 0 }, fish: { long: 8.6, lines: [['bite', 0.7, 2.2], ['again', 3.9, 6.8]], still: [4.6, 3.2], chapter: 1 }, gift: { long: 6.4, lines: [['float', 2.0, 5.2]], still: [2.6, 3.2], chapter: 2 },
  rock: { long: 9.0, lines: [['coins', 2.6, 4.6], ['bump', 5.9, 8.4]], still: [4.0, 3.2], chapter: 3 }, pit: { long: 9.4, lines: [['fell', 2.6, 4.9], ['stuck', 5.6, 8.4]], still: [3.4, 3.2], chapter: 4 }, clock: { long: 4.4, lines: [['time', 1.2, 4.0]], still: [2, 3], chapter: 5 }, party: { long: 5.4, lines: [['cheer', 0.5, 3.6]], still: [1.2, 3], chapter: 5 },
};
/** いまの場所：章に着いている間は整数、章の終わりの余白を送る間に、次の章へ回っていく */
function travel() { for (let i = LAST; i >= 0; i--) { const chapter = document.getElementById(IDS[i]), box = chapter?.getBoundingClientRect(); if (!box || box.top > 0.5) continue; const hold = chapter!.firstElementChild!.getBoundingClientRect().height - innerHeight; return i + (i < LAST ? clamp((-box.top - hold) / Math.max(1, box.height - hold)) : 0); } return 0; }
/** 葉っぱが窓をふさぎきるまでは、前のページの絵のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!turn.falling()) last = still(); return last; }; }
const part = (i: number, name: string) => document.querySelector<HTMLElement>(`#${IDS[i]} ${name}`);
const mark = (i: number, name: string, yes: boolean) => { const one = document.getElementById(IDS[i]); if (one && one.hasAttribute(name) !== yes) one.toggleAttribute(name, yes); };

/** あつまれ どうぶつの森 の世界：筒に巻いた島 */
export const FOREST_ISLAND: Staged = {
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_300_000, 900_000], chase: Infinity }, async ({ small, calm, gone }) => {
    const th = await theatre(canvas, small), above = await sky(), land = await ground(small), green = await greens(small), wood = await grove(PLANTS, green, small), grass = await meadow(small); th.scene.add(above.all); th.roll.add(land.all, wood.all, grass.all); await rest();
    const look = await looks(small, th.env), folk = await cast(look, small), sets: Scene[] = [await camp(look, folk, rest), await dock(look, folk, rest), await lawn(look, folk, rest), await hall(look, folk, rest), await beach(look, green, folk, rest), await plaza(look, folk, rest)], side = await way(look, rest); th.roll.add(side.all, ...sets.map(one => one.all), ...folk.list.map(one => one.all)); await rest();
    const now = lightAt(12), year = seasonAt(180), text = plies(LOOK), wide = matchMedia(WIDE), egg = plays<Egg, ForestWord>(EGGS, onTouch, say, calm), at = new Vector3(), whole: View = { x: 0, y: 0, w: 1, h: 1, on: true };
    /** 章ごとの、帯の見せ方。come は、島が回ってくる進み（0〜1） */
    const bands = IDS.map(() => ({ look: LOOK, top: 0, high: 1, come: 0, eye: null as PerspectiveCamera | null })); let [W, H, key, blank, seen, chief, settling] = [4, 4, '', false, null as Element | null, -1, 0];
    const over = (one: Object3D, up: number, side = 0) => { one.localToWorld(at.set(0, up / one.scale.y, 0)); at.x += side; return at; };
    // 書体があとから届くと、題名の板などの大きさが変わる
    const late = () => { key = ''; }; document.fonts.addEventListener('loadingdone', late);
    /** 章の物を、部品の場所と大きさに合わせる。窓の大きさや言語が変わったときだけ */
    function fit(flows: boolean, slim: boolean) {
      sets.forEach((one, i) => {
        if (!flows) { const root = part(i, '.fr-view'), seat = (name: string) => seatIn(root?.querySelector<HTMLElement>(`[data-seat="${name}"]`) ?? null, root); return settle(one, seat, W, H, LOOK, false); }
        const el = part(i, slim ? '[data-band]' : '.fr-view'), r = el?.getBoundingClientRect(), band = bands[i]; if (!el || !r || r.width < 4) return;
        Object.assign(band, slim ? fitted(LOOK, r.width, r.height, BANDS[i][0], r.height - parseFloat(getComputedStyle(el).paddingBottom), BANDS[i][1]) : { look: LOOK, top: 0, high: r.height });
        // 帯の外（紙の上）にある部品は、島の物にしない
        settle(one, name => { const s = part(i, `[data-seat="${name}"]`)?.getBoundingClientRect(), mid = s && s.top + s.height / 2; return s && s.width > 2 && mid! > r.top && mid! < r.bottom ? { x: s.left - r.left, y: s.top - r.top - band.top, w: s.width, h: s.height } : null; }, r.width, band.high, band.look, slim);
      });
    }
    const settle = (one: Scene, seat: (name: string) => Seat | null, w: number, h: number, look: Look, slim: boolean) => one.fit?.((name, ahead = 0) => slot(seat(name), w, h, ahead, look), (name, v = 0.5) => { const s = seat(name); return s && groundAt(look, ((s.x + s.w / 2) / w) * 2 - 1, 1 - ((s.y + s.h * v) / h) * 2, w / h); }, slim);
    /** 島の 1 つの眺めを描く。p は、いまの場所。spot は、帯の絵の四角、cut は、そのうちの、見せる所 */
    function scene(p: number, dt: number, time: number, to: Look = LOOK, spot: Spot | null = null, cut: Spot | null = null, every = false) {
      const { hour, day } = moment(), aspect = spot ? spot.w / spot.h : W / H; lightAt(hour, now); seasonAt(day, year); const line = th.aim(to, aspect), shake = SHAKEN(egg.at('hive')), /** 島へ渡っている間、これより手前は、まだ海 */ from = ahead() * TURN + SHORE / R; th.light(now); th.roll.rotation.x = p * TURN; look.own.snow.value = year.snow; look.own.glow.value = 0.10 + 0.90 * now.lamp; folk.dress(year.snow, now.lamp);
      above.set(now, line, aspect, time, day); land.set(now, year, time); green.set(year); grass.set(year); wood.set(p * TURN, time, from, shake ? [0, ...shake] : null, every);
      const beat: Beat = { angle: 0, time, dt, now, year, night: now.stars, calm, at: egg.at, look: egg.look }, near = clamp(Math.round(p), 0, LAST), lit = clamp(1 - Math.abs(p - near) / 0.34) * now.lamp;
      side.set({ p, from, every }); folk.list.forEach(one => { one.all.visible = every; }); sets.forEach((one, i) => { beat.angle = (i - p) * TURN; one.all.visible = every || beat.angle > -0.24 && beat.angle < 0.86; if (one.all.visible) one.tick(beat); });
      th.lamps.forEach((lamp, i) => { const one = sets[near].lamps?.[i]; lamp.intensity = one ? one[4] * lit : 0; if (!one) return; const a = (chapterAt(near) + one[1]) / R - p * TURN, r = R + one[2]; lamp.color.set(one[3]); lamp.position.set(one[0], r * Math.cos(a) - R, -r * Math.sin(a)); });
      th.shoot(spot, cut);
    }
    const spots = (i: number, camera: PerspectiveCamera, view: View) => ({ camera, view, spots: Object.fromEntries(Object.entries(sets[i].eggs ?? {}).map(([name, one]) => [name, { at: over(one!.one, one!.up).clone(), r: one!.r }])) });
    /** 話す人の頭の上か横。帯を何枚も描く版面では、筒が、最後に描いた章の向きのままなので、その章の向きへ戻してから測る */
    const mouth = (camera: PerspectiveCamera, view: View, slim = false) => (name: Egg): { x: number; y: number; to?: -1 | 1 } => { const { chapter } = EGGS[name], one = sets[chapter].eggs?.[name]; if (!one) return { x: W / 2, y: H / 2 }; const { above: up = 2.4, to } = (slim && one.slim) || one; if (slim) th.roll.rotation.x = chapter * TURN; return { ...seenAt(over(one.mouth, up, (to ?? 0) * 0.66), camera, view), to }; };
    const once = (every: boolean) => { th.wipe(); scene(0, 0, 0, LOOK, null, null, every); th.done(true, now.stars); th.done(false, now.stars); };
    th.sized(96, 60, 1); [W, H] = [96, 60]; fit(false, false); if (!gone()) await practice(th.renderer, () => once(true)); if (!gone()) await send(th.renderer, th.scene); if (!gone()) { once(false); await rest(); }

    /** 島を回していく：章を画面に留めて、送った分だけ、筒を手前へ回す */
    function pinned(dt: number, time: number) {
      const p = travel() - ahead(), near = Math.round(p); text.set(p, H); egg.tick(dt, p, true, mouth(th.eye, whole)); th.wipe(); scene(p, dt, time); th.done(true, now.stars); lay('.world-forest', Math.abs(p - near) < 0.02 ? [spots(near, th.eye, whole)] : [], W, H);
    }
    /** 章が縦に流れる版面：見えている章の、島の帯を、1 つずつ描く。帯が見えてくると、島が、奥から回ってくる */
    function flowing(dt: number, time: number, slim: boolean) {
      text.clear(); const views = IDS.flatMap((_, i) => { const el = part(i, slim ? '[data-band]' : '.fr-view'), view = el ? box(el, H) : null; return view?.on ? [{ i, view }] : []; }), off = (view: View) => Math.abs(view.y + view.h / 2 - H / 2); chief = views.reduce<(typeof views)[number] | null>((best, one) => (!best || off(one.view) < off(best.view) ? one : best), null)?.i ?? -1;
      const full = (i: number, view: View): View => ({ ...view, y: view.y + bands[i].top, h: bands[i].high }), lead = views.find(one => one.i === chief); egg.tick(dt, chief >= 0 && bands[chief].come >= 1 ? chief : -9, true, name => (lead ? mouth(bands[chief].eye ?? th.eye, full(chief, lead.view), true)(name) : { x: W / 2, y: H / 2 })); th.wipe(); const marks: Parameters<typeof lay>[1] = [];
      for (const { i, view } of views) {
        const band = bands[i], spot = full(i, view); if (calm || i === 0 || turn.coming()) band.come = 1; else if (band.come > 0 || (view.y + view.h * 0.30 < H && view.y + view.h > H * 0.12)) band.come = Math.min(1, band.come + dt / COME);
        // 表紙は、送りはじめると、足もとへ回っていく
        const p = i - ROLL * (1 - band.come) ** 3 + (i === 0 ? (slim && !calm ? 0.16 * clamp(-view.y / view.h) : 0) - ahead() : 0); scene(p, i === chief ? dt : 0, time, band.look, spot, view); band.eye = th.eye.clone(); mark(i, 'data-there', band.come > 0.86); if (band.come >= 1 && (i > 0 || view.y > -view.h * 0.2)) marks.push(spots(i, band.eye, spot));
      }
      th.done(false, now.stars); lay('.world-forest', marks, W, H);
    }
    return {
      sized(w, h, by) { [W, H] = [w, h]; whole.w = w; whole.h = h; th.sized(w, h, by); key = ''; blank = false; },
      draw({ time, dt, main }) {
        // 専用ページを開いている間は、描かない
        if (!main) { if (!blank) { blank = true; th.renderer.setRenderTarget(null); th.renderer.setClearColor(0x9ee0f0, 1); th.renderer.clear(); } egg.tick(dt, -9, false, () => ({ x: 0, y: 0 })); lay('.world-forest', [], W, H); return; }
        const end = document.getElementById('ending'), slim = !wide.matches, flows = slim || calm || !HOLDS; if (!end) return; if (end !== seen || blank) { seen = end; blank = false; key = ''; text.clear(); bands.forEach(band => { band.come = 0; }); }
        const next = `${W}x${H}${document.documentElement.lang}${document.documentElement.dataset.scene}${flows}${slim}`; if (next !== key) { key = next; settling = 0.8; fit(flows, slim); } /* 窓の大きさを変えた直後は、部品の並びが、まだ決まりきっていない。落ち着いたころに、もう一度だけ合わせる */ else if (settling > 0 && (settling -= dt) <= 0) fit(flows, slim); if (flows) flowing(dt, time, slim); else pinned(dt, time);
      },
      drop() { document.fonts.removeEventListener('loadingdone', late); egg.stop(); text.clear(); IDS.forEach((_, i) => mark(i, 'data-there', false)); sets.forEach(one => one.drop()); side.drop(); folk.drop(); look.drop(); grass.drop(); wood.drop(); green.drop(); land.drop(); above.drop(); th.drop(); },
    };
  }),
};
