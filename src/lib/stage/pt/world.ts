import { PerspectiveCamera, SRGBColorSpace, type Texture, Vector3 } from 'three';
import { GAME_ANALYSES } from '../../../content/game-analysis';
import { PROJECTS_DATA } from '../../../content/works';
import { assetUrl } from '../../asset-url';
import { gate as turn } from '../../pt/cover';
import { type Egg, HOLDS, link, WIDE } from '../../pt/link';
import type { Staged } from '../../scene/runner';
import { gallery } from '../gallery';
import { journey, rest } from '../journey';
import { clamp, mix, ramp } from '../maths';
import { practice } from '../practice';
import { box, lay, seenAt, type View } from '../views';
import { cast } from './cast';
import { peer } from './halls';
import { aim, HOME, type Lap, LAPS, wash } from './laps';
import { light, type Mood } from './light';
import { LIT } from './look';
import { FIRST, FOV, GAP, LONGER, type Place, placeAt, type Pose, put, reach, restAt, RESTS, TALES } from './path';
import { FAR, HALF } from './plan';
import { portraits } from './portrait';
import { type Damp, seats } from './seats';
import { IDS, sheets } from './sheets';
import { skins } from './skins';
import { stances } from './stances';
import { send, theatre } from './theatre';
import { type Gate, things } from './things';
import { torch } from './torch';
import { travel, walker } from './walk';

/** 作品の絵の縦横（絵が届いたら、本当の大きさに直す） */
const SHAPES = PROJECTS_DATA.map(() => ({ wide: 1344, high: 756 }));
/** 章ごとの彩蛋 */
const EGGS: Egg[][] = [['lamp', 'gap'], ['photo', 'bag'], [], ['dark'], ['clock', 'phone'], ['door']];

/** 戸が閉まりきるまでは、前のページのまま、描き続ける */
function patient(still: () => number | null) { let last = still(); return () => { if (!turn.falling()) last = still(); return last; }; }

/** P.T. の世界：1 本の L 字の廊下を、6 周する */
export const PT_HALL: Staged = {
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_600_000, 900_000], chase: Infinity }, async ({ small, calm, gone }) => {
    const th = await theatre(canvas, small), skin = await skins(small), set = await things(skin, SHAPES), text = sheets(), feet = walker(), wide = matchMedia(WIDE), team = cast(set, calm), hand = torch(calm); th.scene.add(set.all); await rest();
    const works = gallery(PROJECTS_DATA.map(one => one.image), 5), covers = gallery(GAME_ANALYSES.map(one => assetUrl(one.cover)), small ? 4 : 8), shown = (map: Texture | null) => { if (map && map.colorSpace !== SRGBColorSpace) map.colorSpace = SRGBColorSpace; return map; };
    const picture = (i: number) => { const map = shown(works.get(i)), image = map?.image as { width: number; height: number } | undefined; if (image && SHAPES[i].wide !== image.width) { SHAPES[i] = { wide: image.width, high: image.height }; key = ''; } return map; }, cover = (i: number) => shown(covers.get(i));
    const /** 次の、暗い廊下をのぞくとき */ lamp = { from: new Vector3(), to: new Vector3(), tint: '#ffe9c4', power: 22, wide: 24, core: 9 }, mood: Mood = { ...LAPS[0].mood }, whole: View = { x: 0, y: 0, w: 4, h: 4, on: true }, /** 帯ごとに描くとき、いちばん真ん中に近い帯のカメラ */ lead = new PerspectiveCamera();
    let [W, H, key, blank, seen, shadow, swing, high, tale] = [4, 4, '', false, null as Element | null, '', 0, 1.84, 0], shift: Partial<Pose>[] = [], damps: Damp[][] = IDS.map(() => []); const late = () => { key = ''; }; document.fonts.addEventListener('loadingdone', late);

    /** その回の明かり。gape は、突き当たりの戸の開き、turned は、戸のほうを向いている割合 */
    function lit(lap: number, own: Lap, place: Place, gape: number, turned: number, camera?: PerspectiveCamera) {
      const here = lap === place.lap; Object.assign(mood, own.mood, here ? team.morning() : null); if (lap === 2 && here) mood.two = [own.mood.two[0], own.mood.two[1] * mix(0.55, 1, set.works.level())]; const low = here ? 1 - 0.94 * team.dim() : 1;
      if (here && lap < 5 && gape > 0) { const next = LAPS[lap + 1].mood; mood.day = lap === 4 ? ['#efe6cf', 1.5 * gape] : next.one[1] ? [next.one[0], 0.5 * gape] : ['#8a8260', 0.04 * gape]; } if (low < 1) for (const name of ['one', 'two', 'day', 'air'] as const) mood[name] = [mood[name][0], mood[name][1] * low]; light(mood); LIT.uGape.value = here ? gape : 0; LIT.uBySpot.value = 0;
      if (lap === 3 && here) { LIT.uBySpot.value = 1; aim(hand.beam); } else if (lap < 5 && lap !== 3 && (!here || turned > 0.5) && own !== HOME) aim(wash(lap), (here ? clamp((turned - 0.5) * 2) * (1 - 0.7 * gape) : 1) * low); else if (lap === 2 && here) { const { from, look } = set.works.beam(); aim({ from, to: look, tint: '#ffd9a0', power: 1.7, wide: 60, core: 22 }, set.works.level() * clamp(1 - turned * 2)); } else if (lap === 3) { lamp.from.setFromMatrixPosition(camera!.matrixWorld); lamp.to.set(0, 0, -4).applyMatrix4(camera!.matrixWorld); lamp.to.y = 1.1; aim(lamp, gape); } else aim(own.beam, (lap && lap < 5 ? clamp(1 - turned * 2) : 1) * low);
      LIT.uDamp.value.forEach((one, i) => { const damp = damps[lap][i]; one.w = damp?.deep ?? 0; if (damp) { one.set(damp.at.x, damp.at.y, damp.at.z, damp.deep); LIT.uSpan.value[i].copy(damp.span); } });
    }
    /** いる所から見た廊下を描く。戸が開いていれば、その先の、次の廊下も。spot は、画布の中の四角（なければ、いっぱい） */
    function scene(place: Place, dt: number, time: number, spot: View | null = null, every = false) {
      const { lap, pose, door } = place, aspect = spot ? spot.w / spot.h : W / H; put(th.eye, pose, aspect); const facing = ramp(62, 12, Math.abs(pose.yaw + 90)), gape = lap < 5 ? ramp(4.9, 1.7, door) * facing : 0, tied = 1 - ramp(6.2, 4.4, door) * facing, long = lap === 3 ? LONGER : 0, came = lap > 0 && lap < 5 && pose.z > -2.4 && pose.x < HALF, gate: Gate = lap === 5 ? (pose.yaw < 60 && pose.z > -2.6 ? 'entry' : 'out') : came ? 'entry' : 'end';
      swing += dt; const sway = calm ? 0 : 0.022, push = lap === 0 && !every ? team.sway() : 0; set.lamps[0].swing(Math.sin(swing * 1.34) * sway, Math.cos(swing * 1.13) * sway * 0.6); set.lamps[1].swing(Math.sin(swing * 1.21 + 2) * sway * 0.5 + push, Math.cos(swing * 1.04 + 1) * sway * 0.4);
      if (lap === 3) hand.tick(dt, pose, place.tale >= 0, high, (x, y) => text.spot(3, x - (spot?.x ?? 0), y - (spot?.y ?? 0))); else hand.off();
      set.family().show(album?.maps[team.away ? 1 : 0] ?? null, true); set.family().power(0.62); set.works.tick(dt, link.work, link.thumb, picture, calm); set.hooks.tick(dt, link.key, (performance.now() - link.rung) / 1000, calm); if (lap === 3 || every) set.stories.tick((pose.x - FIRST) / GAP, cover, spot && lap === 3 ? 1.3 : 3.2);
      const shade = () => { th.shade(0); th.shade(1); }, turned = ramp(58, 20, Math.abs(pose.yaw + 90)), view = (which: number, at: Gate, camera?: PerspectiveCamera, own = LAPS[which]) => { set.dress(which, at, every, own); set.say(own.clock); lit(which, own, place, gape, turned, camera); if (!every) team.pose(which, at, own, place, time, which === lap, hand.to); if (which === lap) { const now = `${lap}${at}${every}${gape > 0 ? Math.round(gape * 200) : 0}${sway ? swing : 0}${team.key()}`; if (now !== shadow && lap < 5) { shadow = now; shade(); } } th.shoot(camera ?? th.eye, spot); };
      set.out.cover.visible = lap === 5; set.door.set(gate === 'end' ? gape : lap === 5 && !every ? team.door() : 1, gate === 'end' ? tied : 0); view(lap, gate); if (gate === 'end' && gape > 0.004 && !every) view(lap + 1, 'none', peer(th.eye, long)); if (lap === 5 && team.door() > 0.004) view(4, 'none', peer(th.eye, 0, undefined, true), HOME);
    }
    let album: ReturnType<typeof portraits> | null = null; const once = (every: boolean) => { th.wipe(); if (every) [0, 5].forEach(lap => scene({ ...placeAt(restAt(0)), lap }, 0, 0, null, true)); else scene(placeAt(restAt(0)), 0, 0); th.done(1); };
    th.sized(96, 60, 1); [W, H] = [96, 60]; if (!gone()) await practice(th.renderer, () => once(true)); if (!gone()) await send(th.renderer, th.scene); album = portraits(th, set.rabbit, set.sit); await rest(); th.sized(96, 60, 1); if (!gone()) { once(false); await rest(); }

    /** 文章の濃さ：立ち止まる所の近くでだけ、見せる */
    function words(at: number, place: Place, dark: number) { IDS.forEach((_, i) => { const from = restAt(i), to = i === 3 ? from + GAP * (TALES - 1) : from, off = at < from ? from - at : at > to ? at - to : 0; text.set(i, Math.abs(place.lap - i) > 1 ? 0 : (1 - ramp(0.10, at < from ? 1.5 : 1.25, off)) * (1 - dark), th.eye, place.lap); }); }
    /** 彩蛋の押せる所。章に、着いている間だけ */
    const spots = (i: number, camera: PerspectiveCamera, view: View): Parameters<typeof lay>[1][number] => ({ camera, view, spots: Object.fromEntries((EGGS[i] ?? []).map(egg => [egg, team.spot(egg)])) });
    const lights = (on: boolean) => document.documentElement.toggleAttribute('data-lit', on);
    function pinned(dt: number, time: number) {
      const { p, tale: goal } = travel(TALES); feet.go(reach(p, goal), dt); const at = feet.at(), place = placeAt(at, shift), dark = feet.dark(), there = dark < 0.4 && (place.tale >= 0 ? Math.abs(place.tale - Math.round(place.tale)) < 0.06 : Math.abs(at - restAt(place.lap)) < 0.3); whole.w = W; whole.h = H;
      team.tick(dt, place.p, true, one => seenAt(one, th.eye, whole)); team.who(place, time); th.wipe(); scene(place, dt, time); th.done(1 - dark); words(at, place, dark); lay('.world-pt', there ? [spots(place.lap, th.eye, whole)] : [], W, H); lights(at > restAt(5) - 4.2);
    }
    /** 章が、縦に並んで流れていく版面（狭い窓と、動きを減らす設定）：章ごとの、立ち止まる所から見た廊下を、その章の帯の中に描く */
    function flowing(dt: number, time: number) {
      const bands = IDS.map(id => { const one = document.querySelector(`#${id} .hw-band`); return one ? box(one, H) : null; }), off = (view: View) => Math.abs(view.y + view.h / 2 - H / 2), on = bands.flatMap((view, i) => (view?.on ? [{ i, view }] : [])), chief = on.reduce<(typeof on)[number] | null>((best, one) => (!best || off(one.view) < off(best.view) ? one : best), null);
      tale = calm || Math.abs(link.tale - tale) > 3 ? link.tale : tale + (link.tale - tale) * (1 - Math.exp(-dt * 5)); if (Math.abs(link.tale - tale) < 0.002) tale = link.tale; team.tick(dt, chief?.i ?? -9, true, one => seenAt(one, lead, chief!.view)); th.wipe();
      for (const { i, view } of on) { const first = i === chief!.i, pose = { ...RESTS[i], ...shift[i] }; if (i === 3) pose.x += GAP * tale; scene({ lap: i, pose, p: i, tale: i === 3 ? tale : -1, door: 9, walked: 0 }, first ? dt : 0, time, view); if (first) lead.copy(th.eye); }
      th.done(1); lay('.world-pt', chief ? [spots(chief.i, lead, chief.view)] : [], W, H); lights(chief?.i === 5 && chief.view.y < 60);
    }
    return {
      sized(w, h, by) { [W, H] = [w, h]; th.sized(w, h, by); key = ''; blank = false; },
      draw({ time, dt, main }) {
        // 専用ページを開いている間は、描かない
        if (!main) { if (!blank) { blank = true; th.renderer.setRenderTarget(null); th.renderer.setClearColor(0x0b0a08, 1); th.renderer.clear(); lights(false); } team.tick(dt, -9, false, () => whole); lay('.world-pt', [], W, H); return; }
        const end = document.getElementById('ending'), slim = !wide.matches, flows = slim || calm || !HOLDS; if (!end) return; if (end !== seen || blank) { seen = end; blank = false; key = ''; text.clear(); tale = link.tale; feet.put(reach(travel(TALES).p, travel(TALES).tale)); }
        const next = `${W}x${H}${document.documentElement.lang}${document.documentElement.dataset.scene}${flows}${slim}`; if (next !== key) { key = next; if (flows) text.clear(); const views = IDS.map(id => { const one = flows ? document.querySelector<HTMLElement>(`#${id} .hw-band`) : null; return one ? { w: Math.max(2, one.offsetWidth), h: Math.max(2, one.offsetHeight), top: slim ? parseFloat(getComputedStyle(one).paddingTop) || 0 : 0 } : { w: W, h: H }; }); shift = stances(slim, views); const read = { ...RESTS[3], ...shift[3] }; team.beside(slim ? 9 : (1 - read.pan) * Math.tan(((read.fov ?? FOV) * Math.PI) / 360) * (views[3].w / views[3].h) * (read.z + FAR - 0.3) + read.x - FIRST); text.sized(W, H, shift, views, slim); ({ damps, high } = seats(set, text, team, slim)); } if (flows) flowing(dt, time); else pinned(dt, time);
      },
      drop() { document.fonts.removeEventListener('loadingdone', late); hand.drop(); team.stop(); text.clear(); lights(false); works.drop(); covers.drop(); album?.drop(); set.drop(); skin.drop(); th.drop(); },
    };
  }),
};
