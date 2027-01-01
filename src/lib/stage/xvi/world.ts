import { compactGraphics } from '../../graphics';
import { Color, Euler, HalfFloatType, PerspectiveCamera, Scene, Uniform, Vector3, WebGLRenderer } from 'three';
import { BloomEffect, Effect, EffectComposer, EffectPass, RenderPass } from 'postprocessing';
import type { Staged } from '../../scene/runner';
import { deck, FIRES } from '../../xvi/deck';
import { WIDE } from '../../xvi/wide';
import { journey, rest } from '../journey';
import { prepared } from '../send';
import { marks } from '../marks';
import { ramp } from '../maths';
import { embers, heavens } from './air';
import { crystal, FACES, LEVEL, pictures, REACH, SHOT, SPIKES } from './crystal';
import { eggs } from './eggs';
import { FILM, light, night, SUN } from './light';
import { mirror } from './mirror';
import { freshView, viewAt } from './route';
import type { Sheet } from '../sheet';
import { dress, skinUrl, tiling, undress } from '../skins';
import { shadeMap } from '../sunlit';
import { weaves } from '../weave';
import { LEDGE } from './cliff';
import { sea } from './sea';
import { town } from './town';
import { FRONT_WORKS } from '../../../content/front-page';

/** 文字や絵を重ねる板：プロフィールの 4 本の柱の、手前の面と、作品の絵の面 */
const SHEETS: Record<string, Sheet> = {
  ...Object.fromEntries(SPIKES.map(({ x, z, r, lean }, i) => { const [s, c, w, h, mid] = [Math.sin(lean), Math.cos(lean), 0.70, 5.6, 6.0], at = (u: number, v: number): [number, number, number] => [x + s * (mid + 1.5 + v) + c * u, mid + c * v - s * u, z + r * 0.82 + 0.02]; return [`spike-${i}`, [at(-w, h / 2), at(w, h / 2), at(-w, -h / 2)]]; })),
  face: [[-SHOT[0] / 2, LEVEL + SHOT[1] / 2, REACH], [SHOT[0] / 2, LEVEL + SHOT[1] / 2, REACH], [-SHOT[0] / 2, LEVEL - SHOT[1] / 2, REACH]],
};
/** 影を写す範囲の真ん中（うさぎの足もとから） */
const SHIFT = new Vector3(0.6, 0.3, 0.8);
/** 仕上げ：フィルムの曲線・遠くへ飛ぶときの幕・暗い所の縞を消す、ごく弱いゆらぎ */
class Film extends Effect {
  constructor(veil: Uniform<number>) { super('Film', `${FILM} uniform float veil; void mainImage(const in vec4 c, const in vec2 uv, out vec4 o) { float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5; vec3 s = sqrt(film(max(c.rgb, 0.0)) * (1.0 - veil)) + n / 255.0; o = vec4(s * s, 1.0); }`, { uniforms: new Map([['veil', veil]]) }); }
}

/** FINAL FANTASY XVI の世界：人に力を与え、人を食べつくす大きな結晶。章が進むたびに火が走って割れていき、最後には、なくなって、朝が来る */
export const XVI_WORLD: Staged = {
  run: (...args) => journey(args, { pixels: [1_700_000, 700_000], chase: 4.6 }, async ({ calm, small, gone }) => {
    const lite = compactGraphics();
    const [canvas] = args, renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1);
    const dom = marks(canvas, '.world-xvi'), scene = new Scene(), camera = new PerspectiveCamera(42, 1.6, 0.3, 2000), look = new Euler(0, 0, 0, 'YXZ'), view = freshView(), veil = new Uniform(0), composer = new EffectComposer(renderer, { frameBufferType: HalfFloatType, multisampling: lite ? 0 : small ? 2 : 4 });
    composer.addPass(new RenderPass(scene, camera));
    if (lite) composer.addPass(new EffectPass(camera, new Film(veil)));
    else composer.addPass(new EffectPass(camera, new BloomEffect({ mipmapBlur: true, intensity: 0.85, luminanceThreshold: 1.0, luminanceSmoothing: 0.5, radius: 0.74 }), new Film(veil)));
    let slim = !matchMedia(WIDE).matches; const fires = FIRES.map(one => new Color(one)), fire = new Color(), arrived = Array<number>(FACES).fill(0);
    const [wear, stone, slate, ashlar, veils, relief, moon] = await Promise.all([weaves(['leather', 'canvas', 'wool', 'steel']), dress('rock-coast', 0.105), dress('roof-slate', 1), dress('ashlar', 1), tiling(skinUrl('crystal-veil', 'mask'), false), tiling(skinUrl('crystal-face', 'mat'), false), tiling(skinUrl('moon-face', 'mask'), false)]);
    await rest(); const glass = await crystal(rest, veils, relief);
    await rest(); const water = sea(small, lite), dome = heavens(moon), sparks = embers(small || lite), board = mirror(), cast = await eggs(rest, wear, stone, small), sheets = { ...SHEETS, mirror: board.sheet };
    const [homes, isle] = town(slate, ashlar, stone), shades = shadeMap(scene, light, lite), stand = new Vector3(), from = light.glowAt.value.clone().sub(LEDGE).normalize(); scene.add(...dome.all, homes, isle, glass.all, water, sparks.points, board.board, cast.all); camera.layers.enable(2);
    light.sunWay.value.copy(from); shades.draw(renderer, LEDGE, 5);
    const forget = pictures(FRONT_WORKS.map(one => one.image), glass.own, i => { arrived[i] = 1; });
    // 仕上げの絵まで、実際と同じ順に描いてみせて、組み立てておく
    await rest(); composer.setSize(64, 64, false); if (!gone()) await prepared(renderer, () => composer.render(0.016));

    return {
      sized(wide, high, scale) { slim = !matchMedia(WIDE).matches; night(slim); composer.setSize(Math.round(wide * scale), Math.round(high * scale), false); camera.aspect = wide / high; dome.sized(high * scale / 900); sparks.own.high.value = high * scale; },
      draw({ p, dt, time, veil: shut, main }) {
        light.time.value = time; veil.value = shut;
        // 朝の章だけ、画面の字の色を替える（CSS の data-dawn）
        document.documentElement.toggleAttribute('data-dawn', main && p > 4.72);
        viewAt(p, slim, view); camera.position.copy(view.eye); camera.fov = camera.aspect < 1.6 && !slim ? Math.atan(Math.tan(view.fov * Math.PI / 360) * 1.6 / camera.aspect) * 360 / Math.PI : view.fov;
        look.set(view.pitch * Math.PI / 180 + 0.0022 * Math.sin(time * 0.31), -view.yaw * Math.PI / 180 + 0.003 * Math.sin(time * 0.23), 0); camera.quaternion.setFromEuler(look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
        const { own } = glass, soft = calm ? 1 : 1 - Math.exp(-dt * 7);
        light.dawn.value = ramp(4.4, 4.95, p); light.hot.value = 0.42 * ramp(0.35, 1, p) + 0.58 * ramp(1.4, 2.4, p); light.glow.value = 1 - 0.62 * ramp(2.2, 3, p) - 0.25 * ramp(4, 4.6, p);
        own.spread.value = 9 * ramp(0.3, 1, p) + 9 * ramp(1.2, 2, p) + 46 * ramp(2.05, 2.7, p); own.broken.value = 0.80 * ramp(2.15, 3, p) + 0.20 * ramp(3.1, 4, p); own.fall.value = ramp(4.02, 4.75, p);
        glass.feet.position.y = -40 * ramp(4.05, 4.8, p); own.show.value = main && !slim ? ramp(1.35, 1.9, p) * (1 - ramp(2.08, 2.3, p)) : 0; own.front.value = deck.at; glass.all.visible = p < 4.9; water.visible = p < 1.7 || p > 3.4;
        for (let i = 0; i < FACES; i++) own.shotOn.value[i] += (arrived[i] - own.shotOn.value[i]) * soft;
        for (let i = 0; i < 4; i++) own.lit.value[i] += (+(deck.spike === i) - own.lit.value[i]) * soft;
        // 作品の章では、選んだ面が正面に来る。それまでは、ゆっくり回りながら近づく
        const near = ramp(0.6, 2, p); glass.great.rotation.y = -deck.at * Math.PI * 2 / FACES * near + 0.62 * (1 - near) + Math.max(0, p - 2) * 0.22;
        // 火の色は、作品の章の間だけ、作品ごとに変わる
        const at = Math.min(FACES - 1, Math.max(0, deck.at)), i = Math.min(FACES - 2, Math.floor(at)); fire.copy(fires[i]).lerp(fires[i + 1], at - i).lerp(fires[0], 1 - ramp(1.5, 1.95, p) * (1 - ramp(2.2, 2.7, p))); light.fire.value.lerp(fire, soft);
        sparks.own.much.value = 0.04 + 0.42 * light.hot.value + 0.12 * ramp(3.3, 4, p);
        board.tick(main && !slim ? ramp(2.45, 2.96, p) * (1 - ramp(3.06, 3.5, p)) : 0, deck.cover, dt, calm); cast.tick({ p, dt, time, calm, slim, camera });
        // 崖の上の影：夜は結晶の光、朝は朝日から。入れ替わる間は、影を消しておく
        if (cast.ledge.visible) { const day = light.dawn.value; light.sunWay.value.copy(day > 0.5 ? SUN : from); shades.draw(renderer, stand.copy(LEDGE).add(cast.ledge.position).add(SHIFT), 5); light.shadeOn.value = ramp(0, 0.5, Math.abs(day - 0.5)); }
        if (main) dom.sync(camera, p, { sheets: slim ? undefined : sheets, spots: cast.spots });
        composer.render(dt);
      },
      drop() { document.documentElement.removeAttribute('data-dawn'); forget(); cast.stop(); shades.drop(); wear.drop(); undress({ stone, slate, ashlar }); [veils, relief, moon].forEach(one => one.dispose()); board.drop(); glass.drop(); water.dispose(); composer.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }),
};
