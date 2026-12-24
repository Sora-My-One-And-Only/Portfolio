import { Color, DirectionalLight, HemisphereLight, MathUtils, Vector3 } from 'three';
import { drift } from '../drift';
import { wind } from '../leaves';
import { SKIES } from '../skies';
import { staged } from '../stage';
import { heavens } from '../stars';
import { banded } from './banded';
import { geode } from './geode';
import { home } from './home';
import { nova, shade } from './nova';
import { orrery } from './orrery';
import type { Planet } from './planet';
import { reef } from './reef';
import { star } from './sun';
import { terrace } from './terrace';
import { course, leave, pass, SEATS, sunAt, toward } from './voyage';

const { lerp, smoothstep } = MathUtils;
/** 太陽までの奥行き。どの星よりも遠い */
const FAR = 320;
/** 太陽系儀を置く奥行きと、版面の枠に対する大きさ */
const [DESK, FILL] = [24, 0.35];

/**
 * Outer Wilds の世界：表紙は、針葉樹とたき火のある小さな星の上。読み進めると飛び立ち、章ごとに別の星のそばを通りすぎる。
 * 太陽はだんだん赤く大きくなり、お礼の章で爆発する。星は、手で彫って彩色した模型のように作る
 */
export const OUTER_WORLD = staged({
  shade: { radius: 0.9, power: 2.4 },
  bloom: { power: 0.7, edge: 1 },
  moods: [{
    from: 0,
    shots: [{ chapter: 0, at: [0, 0, 0], to: [0, 0, -10], fov: 40 }],
    air: { color: '#070a14', glow: '#070a14', sun: [0, 1, 0], dense: 0, most: 0 },
    sky: SKIES.night, light: 0.22, seen: 0,
    sway: 0.35,
    grade: { exposure: 1.1, colour: 1.05, contrast: 0.08, corner: 0.3, aside: [0.02, 0.03, 0.07, 0.75] },
  }],
  async build({ scene, camera, each, light }) {
    const [wood, copper, crystal, sea] = await Promise.all([home(light), terrace(light), geode(light), reef(light)]);
    const giant = banded(), names = { terrace: copper, geode: crystal, banded: giant, reef: sea } as const;
    const { sky } = heavens({ count: light ? 1800 : 3800, axis: [0.2, 0.9, 0.3], band: '#3c4270', cloud: '#1d3348' });
    const blaze = star(1), [ray, fill] = [new DirectionalLight('#fff', 0), new HemisphereLight('#7f9ed8', '#2a2140', 0.5)];
    const [burst, veil] = [nova(), shade()], desk = orrery([copper, wood, crystal, sea, giant]);
    desk.whole.rotation.x = 0.40;
    scene.add(sky, blaze.body, ray, ray.target, fill, wood.body, ...Object.values(names).map(one => one.body), desk.whole, burst.sheet, veil.sheet);
    scene.add(drift({ count: 160, size: 0.03, box: [40, 26, 40], flow: [0.1, 0.02, 0.5], stray: 0.3, color: '#ffe6c0', power: 0.7, opacity: 0.6, glow: true }));
    const [way, dawn, warm, late] = [new Vector3(), new Vector3(-0.55, 0.50, -0.67).normalize(), new Color('#ffe3bd'), new Color('#ffb489')];
    const order: Planet[] = [wood, copper, crystal, giant];

    each(({ chapter, clock, aspect }) => {
      wind.value = clock;
      const now = course(chapter, aspect, camera.fov), { trip, tan, narrow, doom } = now, sun = sunAt(now), age = smoothstep(trip, 0.4, 4);
      sky.rotation.set(0.05 * trip, 0.13 * trip, 0);

      const up = leave(wood.radius, now, wood.body.position, wood.body.quaternion, clock);
      // 飛び立つ前は、太陽が地平線の向こうにあり、足もとはたき火だけが照らす
      toward(wood.body.position, sun, tan, wood.sun).lerp(way.copy(dawn), 1 - up).normalize();
      for (const [name, one] of Object.entries(names)) {
        const near = pass(SEATS[name as keyof typeof names], one.radius, now, one.body.position);
        one.body.visible = near > 0.02 && near < 11 && burst.uniforms.grown.value < 0.6;
        toward(one.body.position, sun, tan, one.sun);
      }
      wood.body.visible = trip < 2.4;
      wood.air!.value = lerp(0.34, 0.95, up);
      // 月は、星のそばを離れるときに、カメラの目の前を横切ってしまうので、その前に小さくして消す
      wood.moon.scale.setScalar(1.25 * up * (1 - smoothstep(trip, 1.2, 1.45)) * (1 - narrow) + 1e-4);
      for (const one of [wood, ...Object.values(names)]) if (one.body.visible) one.act?.(clock);
      // 光の向きは、いまそばにいる星に合わせ、次の星へ、なめらかに移す
      const at = Math.min(3, Math.max(0, trip - 1)), i = Math.min(2, Math.floor(at));
      ray.position.copy(order[i].sun).lerp(order[i + 1].sun, smoothstep(at - i, 0.25, 0.75));
      ray.color.copy(warm).lerp(late, age);
      ray.intensity = lerp(1.5, 3.1, up) * (1 - 0.6 * doom);
      fill.intensity = lerp(0.34, 0.62, up);

      const girth = (0.085 + 0.05 * trip) * (1 - 0.35 * narrow) * (1 - 0.93 * smoothstep(chapter, 4.52, 4.66));
      blaze.body.position.set(sun[0] * tan * FAR, sun[1] * tan * FAR, -FAR);
      blaze.body.scale.setScalar(girth * tan * FAR);
      blaze.age.value = age;
      blaze.body.visible = chapter < 4.7;

      const box = document.querySelector('.ow-chart')?.getBoundingClientRect(), high = innerHeight;
      desk.whole.visible = !!box && box.bottom > -200 && box.top < high + 200 && chapter > 3 && chapter < 4.75;
      if (box && desk.whole.visible) {
        const size = Math.min(box.width, box.height) * FILL * 2 / high;
        desk.whole.position.set((box.left + box.width / 2 - innerWidth / 2) / high * 2 * tan * DESK, (0.5 - (box.top + box.height * 0.50) / high) * 2 * tan * DESK, -DESK);
        desk.whole.scale.setScalar(size * tan * DESK);
        desk.act(clock);
      }

      burst.uniforms.aspect.value = aspect;
      burst.uniforms.at.value.set(...sun);
      burst.uniforms.spark.value = smoothstep(chapter, 4.52, 4.66);
      burst.uniforms.grown.value = smoothstep(chapter, 4.62, 5);
      burst.sheet.visible = chapter > 4.5;
      veil.much.value = Math.max(0.6 * narrow * smoothstep(chapter, 0.6, 1.1) * (1 - smoothstep(chapter, 4.5, 4.9)), 0.42 * smoothstep(chapter, 2.9, 3.3) * (1 - smoothstep(chapter, 3.8, 4.2)));
      veil.sheet.visible = veil.much.value > 0.01;
    });
  },
});
