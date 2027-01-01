import { CanvasTexture } from 'three';
import { assetUrl } from '../../asset-url';
import { link } from '../../kirby/link';
import { gallery } from '../gallery';
import { ramp } from '../maths';
import type { Hide } from './looks';
import { STEP } from './hours';
import { DOORS } from './shops';
import { AT, MANY, STATIONS } from './stations';
import type { Street } from './street';
import type { Theatre } from './theatre';
import type { Leg } from './walk';
import { FRONT_WORKS, frontArticles } from '../../../content/front-page';

const ARTICLES = frontArticles('kirby');
/** 記事の絵を、荷物入れの扉の割り付けどおりに、1 枚にまとめる */
async function covers(small: boolean) {
  const canvas = document.createElement('canvas'), { across, down } = DOORS, [w, h] = small ? [512, 165] : [960, 310]; canvas.width = w * across; canvas.height = h * down; const pen = canvas.getContext('2d')!; pen.fillStyle = '#20303a'; pen.fillRect(0, 0, canvas.width, canvas.height);
  await Promise.all(ARTICLES.map(async (one, i) => { const image = new Image(); image.src = assetUrl(one.cover); try { await image.decode(); } catch { return; } pen.drawImage(image, (i % across) * w, Math.floor(i / across) * h, w, h); }));
  const map = new CanvasTexture(canvas); map.anisotropy = 8; return map;
}
/** 含まれた物が、また役に立つところ：画面が点く・指した品が跳ねる・選んだ扉が開く・電話が鳴る・街灯がともる */
export function life(th: Theatre, road: Street, skin: Hide, small: boolean, calm: boolean) {
  const works = gallery(FRONT_WORKS.map(one => one.image), small ? 2 : MANY), lit = new Array<number>(STATIONS).fill(0), goods = [0, 0, 0, 0], doors = ARTICLES.map(() => 0); let [call, blaze, atlas, gone] = [0, 0, null as CanvasTexture | null, false];
  void covers(small).then(map => { if (gone) map.dispose(); else atlas = map; }).catch(() => {});
  return {
    /** dim は、テレビの絵の暗さ（中に、だれかがいる）。rung は、電話が、もう鳴っているか */
    tick({ from, to, t }: Leg, dt: number, time: number, dim: number, rung: boolean) {
      const held = t >= 1 ? 1 : ramp(0.74, 0.96, t), quick = 1 - Math.exp(-dt * 12), near = (now: number, want: number) => (calm ? want : now + (want - now) * quick); if (to >= AT.screen && to < AT.rack) works.get((to - AT.screen + 1) % MANY);
      road.stops.forEach((stop, i) => {
        if (!stop?.thing.all.visible) return; const own = i === to ? held : i === from && t < 1 ? ramp(0.16, 0.04, t) : 0; lit[i] = calm ? own : lit[i] + (own - lit[i]) * (1 - Math.exp(-dt * 16));
        if (i >= AT.screen && i < AT.rack) { const map = works.get(i - AT.screen); stop.thing.show!(map, map ? lit[i] * (i === AT.screen ? 1 - 0.86 * dim : 1) : 0); } else if (i === AT.rack && atlas) stop.thing.show!(atlas, 1); stop.thing.live?.(own, time);
      });
      const shop = road.stops[AT.shop]?.thing, rack = road.stops[AT.rack]?.thing; goods.forEach((k, i) => { goods[i] = near(k, +(link.topic === i)); shop?.poke!(`good${i}`, goods[i]); }); doors.forEach((k, i) => { doors[i] = near(k, link.tale === i ? 1 : link.near === i ? 0.45 : 0); rack?.poke!(`door${i}`, doors[i]); }); call = near(call, +link.call); if (!rung) road.stops[AT.booth]?.thing.poke!('ring', call);
    },
    /** もちの中の灯り。街灯を含んでいる間だけ、皮が透けて、まわりの草まで明るくなる。drift は、灯りが浮いている分 */
    shine({ from, to, t }: Leg, dt: number, drift: { x: number; y: number }) {
      const want = to === AT.lamp ? (t >= 1 ? 1 : ramp(0.80, 1, t)) : from === AT.lamp ? ramp(0.2, 0, t) : 0; if (dt) blaze = calm ? want : blaze + (want - blaze) * (1 - Math.exp(-dt * 7)); /* 止まっている眺め（スマホの、となりの帯）では、ほかの帯の灯りの強さを変えない */ const lamp = dt ? blaze : want, x = AT.lamp * STEP + drift.x, y = 2.36 + drift.y, { value } = road.grass.own.lamp;
      skin.own.glow.value = lamp * 0.62; skin.own.heart.value.set(x, y, 0); th.lamp.position.set(x, y - 0.3, 0.75); th.lamp.intensity = lamp * 9; value[0] = x; value[3] = lamp * 0.62;
    },
    drop() { gone = true; works.drop(); atlas?.dispose(); },
  };
}
