import { Euler, Mesh, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import type { Staged } from '../../scene/runner';
import { hare } from './hare';
import { grove, land } from './land';
import { lake } from './lake';
import { light, toon } from './look';
import { WIDE } from '../../zelda/wide';
import { journey, rest } from '../journey';
import { marks } from '../marks';
import { compiled } from '../practice';
import { shadeMap } from '../sunlit';
import { meadow } from './meadow';
import { freshView, viewAt } from './route';
import { sky } from './sky';
import { PLACES, things } from './things';
import { setHour } from './time';
import { wood } from './wood';

/** 地面の、近くと遠くの見た目。急な所には、岩の層を、草の所には、風の波を描く */
const soil = (near: boolean) => toon({ soft: near ? 0.26 : 0.34, paint: `
  float steep = 1.0 - smoothstep(0.62, 0.84, n.y); vec2 q = at.xz;
  float wave = 0.5 + 0.5 * sin(dot(q, vec2(0.93, 0.36)) * 0.16 - time * 1.35 + 1.7 * sin(q.y * 0.071 + time * 0.13) + 0.8 * sin(dot(q, vec2(0.93, 0.36)) * 0.05));
  base *= 1.0 + (wave - 0.5) * 0.14 * (1.0 - steep) * ${near ? '1.0' : '0.0'};
  float band = sin(at.y * 2.3 + 1.4 * sin(q.x * 0.21 + q.y * 0.13) + 0.6 * sin(q.x * 0.9)); base *= 1.0 - steep * 0.13 * smoothstep(0.1, 0.9, band);` });

/**
 * ゼルダの世界：崖の上から見えた場所へ、うさぎが耳を広げて飛んでいく、1 続きの大地。
 * 章はそれぞれ、ほんとうにその場所にある。スクロールすると飛び、章に着くと、そこに立つ
 */
export const ZELDA_WORLD: Staged = {
  run: (...args) => journey(args, { pixels: [2_100_000, 900_000], chase: 5.2 }, async ({ calm, small, gone }) => {
    const [canvas, still] = args, renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.debug.checkShaderErrors = import.meta.env.DEV;
    renderer.setPixelRatio(1); renderer.autoClear = true; renderer.setClearColor('#7fb0c4');
    const dom = marks(canvas, '.world-zelda'), scene = new Scene(), camera = new PerspectiveCamera(45, 1.6, 0.2, 9000), view = freshView(), heavens = sky(), me = hare(1.12), shades = shadeMap(scene, light), mid = new Vector3(), ahead = new Vector3(), look = new Euler(0, 0, 0, 'YXZ');
    let slim = !matchMedia(WIDE).matches;

    await rest(); const trees = grove();
    await rest(); const earth = await land(trees, rest), ground = { ground: { value: earth.map }, groundTone: { value: earth.tone }, groundFrame: { value: earth.frame }, groundSize: { value: earth.size } };
    await rest();
    const grass = meadow(ground, small), water = lake(ground), [near, far] = [new Mesh(earth.near, soil(true)), new Mesh(earth.far, soil(false))];
    scene.add(heavens.all, near, far, water.water, ...grass.all, ...wood(trees, small), me.all);
    await rest(); const props = things(me, water.drop); scene.add(props.all);
    await rest(); setHour(0); viewAt(still() ?? 0, slim, view); me.pose(view.pose, 0, [1, 0]);
    if (!gone()) await compiled(renderer, [[scene, camera]]);

    return {
      sized(wide, high, scale) { slim = !matchMedia(WIDE).matches; renderer.setSize(Math.round(wide * scale), Math.round(high * scale), false); camera.aspect = wide / high; heavens.sized(scale * high / 900); },
      draw({ p, dt, time, veil, main }) {
        light.time.value = time; light.veil.value = veil;
        setHour(p); viewAt(p, slim, view); heavens.seen(1);
        camera.position.copy(view.eye); camera.fov = camera.aspect < 1.6 && !slim ? Math.atan(Math.tan(view.fov * Math.PI / 360) * 1.6 / camera.aspect) * 360 / Math.PI : view.fov;
        look.set((view.pitch + (props.act()?.tilt ?? 0)) * Math.PI / 180 + 0.0025 * Math.sin(time * 0.5), -view.yaw * Math.PI / 180 + 0.003 * Math.sin(time * 0.37), 0);
        camera.quaternion.setFromEuler(look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
        // 彩蛋が起きている間は、うさぎに、その動きを足す
        props.tick({ p, dt, time, main, calm, slim }); const act = props.act();
        if (act) { if (act.pose) Object.assign(view.pose, act.pose); if (act.move) view.hare.add(act.move); view.face = act.face ?? view.face; }
        me.all.position.copy(view.hare); me.all.rotation.y = -view.face * Math.PI / 180;
        me.pose(view.pose, time, view.air > 0.5 ? [0, 1] : [0.86, 0.5]);
        camera.getWorldDirection(ahead); const flat = Math.hypot(ahead.x, ahead.z) || 1;
        grass.follow(camera.position.x, camera.position.z, { x: ahead.x / flat, z: ahead.z / flat }, view.hare);
        mid.set(camera.position.x + ahead.x / flat * 15, view.air > 0.3 ? view.hare.y : view.hare.y + 1, camera.position.z + ahead.z / flat * 15);
        if (main) dom.sync(camera, p, { sheets: props.sheets, spots: props.spots, places: PLACES });
        shades.draw(renderer, mid, view.air > 0.3 ? 46 : 26);
        renderer.render(scene, camera);
      },
      drop() { earth.map.dispose(); earth.tone.dispose(); props.stop(); shades.drop(); heavens.drop(); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }),
};
