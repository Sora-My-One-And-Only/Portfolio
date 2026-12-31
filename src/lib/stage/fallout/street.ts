import { Group, Mesh, type MeshStandardMaterial, PlaneGeometry, type Vector3Tuple } from 'three';
import { dice } from '../maths';
import { bit, slab } from '../parts';
import { per } from '../skins';
import { stuff } from '../stuff';
import { house, letterbox, stand, trike } from './corner';
import type { Kit } from './kit';
import { tufts } from './land';
import { printed } from './print';

/** 売り場・郵便受け・家・三輪車の、置き場所と向き */
const [STAND, POST, HOME, BIKE]: [Vector3Tuple, number][] = [[[-1.0, 0, 0], 0], [[2.15, 0, 0.35], -0.18], [[3.6, 0, -8.5], 0], [[4.1, 0, -1.5], 0.5]];
/** 地面の割り方：手前が車道、縁石、敷石の歩道、奥が芝生と、玄関までの小道 */
const ZONES = 'vec2 q = vWorld.xz; bool path = abs(q.x - 4.62) < 0.62 && q.y > -8.4; vec2 g = path && q.y < -1.9 ? (q - vec2(4.0, 0.0)) / vec2(1.24, 0.80) : q / vec2(0.92, 0.86), id = floor(g), in_ = fract(g); vec2 cell = path && q.y < -1.9 ? vec2(1.24, 0.80) : vec2(0.92, 0.86), e2 = min(in_, 1.0 - in_) * cell;';
/** 敷石の歩道と、芝生。いまは、敷石が割れて、芝生は乾いた土になっている */
function floor(kit: Kit) {
  const { make } = kit, shape = bit(new PlaneGeometry(220, 122, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, -56), '#ffffff'), flat = new Mesh(shape, printed({ paint: `${ZONES} gloss = 0.0; float joint = min(e2.x, e2.y); tint = vec3(0.32, 0.50, 0.19); if (q.y < -13.0) tint = vec3(0.24, 0.46, 0.24); if (q.y < -40.0) tint = vec3(0.17, 0.38, 0.32); if (q.y > -1.9 || path) tint = joint < 0.012 ? vec3(0.52, 0.44, 0.29) : vec3(0.78, 0.68, 0.46) * (0.95 + 0.07 * mod(id.x + id.y, 2.0)); if (q.y > 1.5) tint = vec3(0.90, 0.82, 0.62); if (q.y > 1.7) tint = vec3(0.225, 0.245, 0.285);` }));
  const real = new Mesh(shape, stuff({ own: { ...make.own('earth'), ...make.own('wall'), ...make.own('road') }, head: 'vec3 gBend = vec3(0.0); float gDip = 0.0;', paint: `${ZONES}
    float rag = (n3(vec3(q * 1.1, 1.0)) - 0.5) * 0.9 + (n3(vec3(q * 4.3, 4.0)) - 0.5) * 0.30, near = exp(-length(vWorld - cameraPosition) * 0.05), h = h3(vec3(id, path ? 5.0 : 3.0)), joint = min(e2.x, e2.y) + (n3(vec3(q * 11.0, 2.0)) - 0.5) * 0.022, laid = max(smoothstep(-2.02, -1.84, q.y + rag * 0.35), path ? smoothstep(0.60, 0.72, h + 0.30) : 0.0);
    vec3 e = texture2D(earthArt, q * ${per(make.sets.earth)}).rgb * ${make.sets.earth.gain.toFixed(3)}, e1 = texture2D(earthArt, q.yx * ${per(make.sets.earth)} * 0.23 + 0.4).rgb * ${make.sets.earth.gain.toFixed(3)}; e = mix(e, e1, 0.45) * mix(vec3(0.90, 0.86, 0.76), vec3(1.0, 1.0, 0.90), n3(vec3(q * 0.21, 3.0)));
    vec2 k = ${per(make.sets.wall)}; vec3 s = texture2D(wallArt, (q + h * 7.0) * k).rgb; s = mix(vec3(dot(s, vec3(0.3, 0.55, 0.15))), s, 0.55) * vec3(0.62, 0.585, 0.50) * (0.74 + 0.46 * h); float crack = smoothstep(0.016, 0.004, abs(n3(vec3(q * 1.9 + h * 5.0, 6.0)) - 0.5) * (0.25 + step(0.45, h)));
    float dirt = smoothstep(0.52, 0.74, n3(vec3(q * 0.75, 9.0)) * 0.72 + n3(vec3(q * 3.1, 2.0)) * 0.28 + (h > 0.90 ? 0.4 : 0.0)), gap = smoothstep(0.022, 0.008, joint); s = mix(s, vec3(0.085, 0.070, 0.052), max(gap, crack * 0.75) * 0.85); s = mix(s, e, dirt * 0.9);
    vec3 r = texture2D(roadArt, q * ${per(make.sets.road)}).rgb * ${make.sets.road.gain.toFixed(3)}; float street = smoothstep(1.66, 1.72, q.y), kerb = smoothstep(1.46, 1.50, q.y) * (1.0 - street); s = mix(s, s * 1.25 + 0.03, kerb * (1.0 - dirt)); diffuseColor.rgb = mix(mix(e, s, laid), r, street); gloss = 0.08; metal = 0.0;
    vec2 b1 = texture2D(earthNor, q * ${per(make.sets.earth)}).xy - 0.5, b2 = texture2D(wallNor, (q + h * 7.0) * k).xy - 0.5, b = mix(b1, mix(b2, b1, dirt), laid) * 2.0; vec2 tip = (vec2(h, h3(vec3(id, 8.0))) - 0.5) * 0.10 * laid * (1.0 - dirt); gBend = vec3(b.x, 0.0, b.y) * near + vec3(tip.x, 0.0, tip.y); gDip = -(gap + crack * 0.5) * 0.004 * laid * (1.0 - dirt) * near;`, lean: 'gBend', bump: 'gDip' })); real.receiveShadow = true; return { flat, real };
}
/** 町の角ぜんぶ：新聞の売り場と、郵便受けのある家の前庭。2 つの章が、同じ所を、別の向きから使う */
export function street(kit: Kit, small: boolean) {
  const ad = new Group(), now = new Group(), ground = floor(kit), shop = stand(kit), post = letterbox(kit), home = house(kit), bike = trike(kit); ad.add(ground.flat); now.add(ground.real);
  for (const [one, [at, turn]] of [[shop, STAND], [post, POST], [home, HOME], [bike, BIKE]] as const) for (const [group, to] of [[one.ad, ad], [one.now, now]] as const) { group.position.set(...at); group.rotation.y = turn; to.add(group); } bike.now.rotation.set(0, BIKE[1], 0);
  // 箱の中に積もった、二百年分の手紙
  const mail = kit.both(); mail.now('plain', ...Array.from({ length: 64 }, (_, i) => { const row = i % 4, pile = Math.floor(i / 4), side = row < 2 ? -1 : 1; return bit(slab(0.150, 0.0085, 0.100, 0.003), ['#eadfc2', '#e2d3ae', '#d9c398', '#c98a72'][Math.floor(dice(i, 3) * 3.99)], { at: [side * (0.165 + 0.012 * (dice(i, 1) - 0.5)), post.mid[1] - 0.268 + pile * 0.0135 + 0.006, (row % 2 ? 0.16 : -0.02) + 0.02 * (dice(i, 2) - 0.5)], turn: [0, (dice(i, 4) - 0.5) * 0.7, 0] }, 0.1); })); const letters = mail.done().now; post.now.add(letters);
  const grass = tufts(small ? 130 : 380, i => { const x = -11 + 24 * dice(i, 1, 41), z = -1.75 - 9 * dice(i, 2, 41) ** 1.7; if (i % 7 === 0) return [Math.round(x / 0.92) * 0.92 + 0.02, 0, -1.7 + 3.1 * dice(i, 3, 41)]; return Math.abs(x - 4.62) < 0.6 || (Math.abs(x + 1) < 1.5 && z > -1.9) || (x > -1.2 && x < 8 && z < -8) ? null : [x, 0, z]; }); now.add(grass);
  return { ad, now, shop, post, /** 章ごとに、見せるものを替える */ show(which: 'shop' | 'post') { for (const one of [shop.ad, shop.now]) one.visible = which === 'shop'; for (const one of [post.ad, post.now, bike.ad, bike.now]) one.visible = which === 'post'; }, drop() { grass.geometry.dispose(); (grass.material as MeshStandardMaterial).dispose(); grass.dispose(); ground.flat.geometry.dispose(); } };
}
export type Street = ReturnType<typeof street>;
