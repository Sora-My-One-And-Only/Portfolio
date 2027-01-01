import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, OrthographicCamera, PlaneGeometry, Scene, SphereGeometry, Texture, Vector3, Vector4, type Vector3Tuple, type WebGLRenderer, WebGLRenderTarget } from 'three';
import { assetUrl } from '../../asset-url';
import { ACROSS, board, PRINT, PRINTS } from '../../sifu/board';
import { link } from '../../sifu/link';
import { picture } from '../load';
import { mix, ramp } from '../maths';
import { bit, fuse, solid, taper } from '../parts';
import { between } from './fighter';
import { light, painted } from './look';
import { put, REST, STROKE } from './poses';
import { type Beat, type Cast, type Room, sheet } from './room';
import { frontArticles } from '../../../content/front-page';

const ARTICLES = frontArticles('sifu');

const dice = (n: number, s = 0) => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** 影の中と外。板の上のものは、どれも、これを掛ける */
const CAST = 'uniform sampler2D gobo; uniform vec4 goboAt; uniform vec2 frame; uniform float goboOn; float shaded() { vec2 u = (gl_FragCoord.xy / frame - goboAt.xy) / goboAt.zw; if (goboOn <= 0.0 || min(u.x, u.y) < 0.0 || max(u.x, u.y) > 1.0) return 1.0; float k = 0.0; for (int i = 0; i < 9; i++) { float a = float(i) * 2.4; k += texture2D(gobo, u + 0.0032 * sqrt(float(i)) * vec2(cos(a), sin(a))).a; } return 1.0 - goboOn * k / 9.0; }';

/** 分析：夜の、線索の板。記事の数だけの写真を赤い糸でつなぎ、吊り下げた明かりが、いま読んでいる 1 枚だけを照らす。左には、板の前に立つ、うさぎの大きな影 */
export function clues({ me, crew }: Cast, small: boolean): Room & { look(renderer: WebGLRenderer, beat: Beat, frame: [number, number], box: [number, number, number, number]): void; load(renderer: WebGLRenderer, rest: () => Promise<void>, gone: () => boolean): Promise<void>; drop(): void } {
  const all = new Group(), target = new WebGLRenderTarget(512, 640), own = { gobo: { value: target.texture }, goboAt: { value: new Vector4(0, 0, 0.4, 1) }, frame: { value: { x: 1, y: 1 } }, goboOn: { value: 0.9 } };
  const wood = painted({ wall: 'xy', own, head: CAST, beam: '0.10', paint: 'base = vec3(0.108, 0.082, 0.150); float seam = fract((vAt.y + 0.3) / 1.45); base *= 1.0 - 0.5 * smoothstep(0.012, 0.0, min(seam, 1.0 - seam) * 1.45); base *= 0.86 + 0.24 * n2(vAt.xy * vec2(3.0, 9.0));', after: 'c *= mix(0.10, 1.0, shaded());' }), thing = painted({ dab: 16, own, head: CAST, after: '{ vec2 d = (vAt.xy - pool.xy) / pool.z; c = base * (deep + fill + key * pool.w * 0.85 * exp(-dot(d, d) * 1.6)); c *= mix(0.10, 1.0, shaded()); }' });
  all.add(sheet(34, 16, wood, [0, 0, 0]));
  const maps = ARTICLES.map(() => new Texture()), frameShape = new PlaneGeometry(PRINT.wide, PRINT.high), paper = bit(new BoxGeometry(PRINT.wide + 0.10, PRINT.high + 0.10, 0.012), '#d9d0c2', {}, 0.1), pin = bit(new SphereGeometry(0.042, 14, 10), '#c41e1c', {}, 0.7);
  const photo = maps.map(map => painted({ dab: 1, own: { ...own, map: { value: map } }, before: 'varying vec2 vAcross;', sway: 'vAcross = uv;', head: `varying vec2 vAcross; uniform sampler2D map; ${CAST}`, air: false, after: '{ vec2 d = (vAt.xy - pool.xy) / pool.z; vec3 t = texture2D(map, vAcross).rgb; c = pow(t * mix(0.24, 1.0, smoothstep(0.10, 0.70, exp(-dot(d, d) * 1.2))) * mix(0.16, 1.0, shaded()), vec3(2.2)); c = c / (1.0 - 0.22 * min(3.0, dot(c, vec3(0.3, 0.5, 0.2)))); }' }));
  const prints = PRINTS.map(({ x, y, tilt }, i) => { const hold = new Group(), face = new Mesh(frameShape, photo[i]); face.position.z = 0.016; face.geometry.setAttribute('color', face.geometry.getAttribute('normal')); const nail = solid(pin, thing); nail.position.set(0, PRINT.high / 2 + 0.005, 0.045); hold.position.set(x, y, 0.05); hold.rotation.z = tilt; hold.add(solid(paper, thing), face, nail); all.add(hold); return hold; });
  // 写真から写真へ、順に渡した赤い糸と、段をまたぐ、くすんだ糸（上の段の写真と、折り返した真下の写真）。まわりには、小さな紙きれ
  const across = PRINTS.flatMap((_, i) => { const below = (Math.floor(i / ACROSS) * 2 + 2) * ACROSS - 1 - i; return i % ACROSS !== ACROSS - 1 && below < PRINTS.length ? [[i, below]] : []; });
  const peg = (i: number): Vector3Tuple => { const { x, y, tilt } = PRINTS[i], h = PRINT.high / 2; return [x - Math.sin(tilt) * h, y + Math.cos(tilt) * h, 0.105]; }, string = (a: Vector3Tuple, b: Vector3Tuple, drop: number) => taper([a, [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) - drop, 0.12], b], () => 0.0085, 18, 5);
  all.add(solid(fuse([...PRINTS.slice(1).map((_, i) => bit(string(peg(i), peg(i + 1), 0.05), '#c41e1c')), ...across.map(([a, b]) => bit(string(peg(a), peg(b), 0.03), '#8d1a1a'))]), thing));
  all.add(solid(fuse(Array.from({ length: 30 }, (_, i) => { const x = (dice(i, 1) - 0.5) * 15, y = (dice(i, 2) - 0.5) * 6.4; return bit(new BoxGeometry(0.24 + 0.22 * dice(i, 3), 0.20 + 0.16 * dice(i, 4), 0.006), ['#8f8a86', '#a89a78', '#6f7a92', '#93675f'][i % 4], { at: [x, y, 0.012 + 0.004 * (i % 3)], turn: [0, 0, (dice(i, 5) - 0.5) * 0.5] }, 0.05); })), thing));
  // 吊り下げた明かり
  const lamp = new Group(); lamp.add(solid(fuse([bit(new CylinderGeometry(0.008, 0.008, 3, 6), '#17131f', { at: [0, 1.5, 0] }), bit(new CylinderGeometry(0.055, 0.21, 0.17, 24, 1, true), '#2a2440', { at: [0, 0, 0] }, 0.4), bit(new CylinderGeometry(0.05, 0.05, 0.06, 14), '#17131f', { at: [0, 0.10, 0] }, 0.4)]), painted({ side: 2, dab: 14 })), new Mesh(bit(new SphereGeometry(0.062, 16, 12), '#ffffff', { at: [0, -0.055, 0] }), painted({ air: false, after: 'c = vec3(2.4, 1.9, 1.15);' }))); all.add(lamp);
  // 影だけを写す、別の小さな舞台。横を向いて立つので、鼻先とひげが、影の形に出る
  const dark = new Scene(), eye = new OrthographicCamera(-0.80, 0.80, 2.05, 0.05, 0.1, 20), black = new MeshBasicMaterial({ color: '#000000', side: 2 }); eye.position.set(0.10, 0, 8); dark.overrideMaterial = black;
  let [cx, cy, glow] = [PRINTS[link.print].x, PRINTS[link.print].y, 0]; const swing = { a: 0, v: 0 }, spot = new Vector3(), mouth = new Vector3();
  const room: ReturnType<typeof clues> = {
    all, wide: { pane: [0.415, 0.24, 0.42, 0.46], mid: [0, 0, 0], tall: 1.0, wide: PRINT.wide, far: 7.0, eye: 0 }, slim: { mid: [0, 0, 0], tall: 1.9, wide: PRINT.wide + 0.16, far: 7.0, eye: 0 }, shade: [new Vector3(0, 0, 0), 3.4], egg: 'shadow', spot, r: 0.42, mouth,
    async load(renderer, rest, gone) {
      for (const [i, { cover }] of ARTICLES.entries()) { let bits: ImageBitmap; try { bits = await picture(assetUrl(cover)); } catch { continue; } if (gone()) return; const canvas = (typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas')), w = small ? 720 : 1100, h = Math.round(w * 620 / 1920); canvas.width = w; canvas.height = h; const pen = canvas.getContext('2d')!; pen.imageSmoothingQuality = 'high'; pen.drawImage(bits, 0, 0, w, h); maps[i].image = canvas; maps[i].anisotropy = 8; maps[i].needsUpdate = true; renderer.initTexture(maps[i]); bits.close(); await rest(); }
    },
    /** 影の形を写す。frame は、描く画布の大きさ、box は、影の落ちる所（画面に対する割合。左下が原点） */
    look(renderer, { time, at, look: seen, slim }, [w, h], box) {
      const t = at('shadow'), alone = t < 0 ? 0 : ramp(0.2, 0.8, t) * (1 - ramp(4.1, 4.3, t)), up = ramp(0, 1, (time * 0.11) % 1 * 4) * (1 - ramp(0, 1, (time * 0.11) % 1 * 4 - 2.4)), pose = between({ ...REST, stick: null, grip: [null, null], look: 0.04 * Math.sin(time * 0.5), nod: 0.10 }, STROKE, Math.max(alone, 0.0) * 1);
      if (alone > 0.4) pose.hands[0] = [-0.06, 1.16 - 0.17 * (0.5 + 0.5 * Math.sin(t * 3.4)), -0.36]; pose.tip = 0.05 * up; const turn = -(Math.PI / 2) - 0.10 - alone * 0.55 + 0.05 * seen('shadow') * Math.sin(time * 10), parent = me.all.parent;
      crew.forEach(one => { one.all.visible = false; }); me.all.visible = true; put(me.all, [0, 0, 0], turn); me.pose(pose, time, 0.66); dark.add(me.all); renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(dark, eye); renderer.setRenderTarget(null); renderer.setClearColor(0, 1); parent?.add(me.all);
      own.goboAt.value.set(...box); own.frame.value.x = w; own.frame.value.y = h; own.goboOn.value = slim ? 0.72 : 0.92;
    },
    tick({ time, dt, calm, main, slim, look: seen }) {
      me.all.visible = false; crew.forEach(one => { one.all.visible = false; }); const to = PRINTS[link.print], drag = link.drag, pulled = drag[0] || drag[1], quick = calm ? 1 : 1 - Math.exp(-dt * (pulled ? 18 : 5.2)), [gx, gy] = [to.x - drag[0] / board.unit, to.y + drag[1] / board.unit], vx = (gx - cx) * quick; cx += vx; cy += (gy - cy) * quick;
      swing.v += (-swing.a * 9 - swing.v * 1.1) * dt + vx * -0.55; swing.a += swing.v * dt; if (calm) swing.a = 0; const lean = swing.a + (calm ? 0 : 0.018 * Math.sin(time * 1.3)); room.wide.mid = [cx, cy, 0]; room.slim.mid = [cx, cy, 0]; room.wide.eye = room.slim.eye = cy; glow += ((main ? 1 : 0.6) - glow) * (1 - Math.exp(-dt * 3));
      const high = slim ? 0.86 : 0.96; lamp.position.set(cx + Math.sin(lean) * 0.6, cy + high, 0.95); lamp.rotation.z = lean; light.pool.value.set(cx + lean * 2.6, cy + 0.02, slim ? 1.9 : 2.15, 1.75 * glow); prints.forEach((one, i) => { one.rotation.z = PRINTS[i].tilt * (i === link.print ? 0.25 : 1) + 0.0 * seen('shadow'); one.position.z = 0.05 + (i === link.print ? 0.05 : 0); });
    },
    drop() { target.dispose(); black.dispose(); maps.forEach(map => map.dispose()); },
  };
  return room;
}
