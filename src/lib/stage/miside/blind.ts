import { CylinderGeometry, Group, Mesh, PlaneGeometry, ShaderMaterial, type Texture } from 'three';
import { bit, slab } from '../parts';
import { DoubleSide, stuff } from '../stuff';
import { KIND } from '../weave';
import { discard, pane, shaded } from './carts';
import type { Looks } from './looks';
import { C, glsl, type Spot, TRUE } from './tones';
import { heartShape } from './window';

/** 記事を刷った、巻き上げの日よけ。替えるときは、上まで巻き上がって、次の 1 枚が下りてくる。布の向こうの夕日で、うっすら光る */
export function blind(looks: Looks) {
  const picture = { value: null as Texture | null }, fall = { value: 0 }, through = looks.me.through, shown = { value: 0 }; let all = new Group(), roll: Group | null = null, high = 1, top = 0;
  const cloth = stuff({ wear: looks.wear, fine: '1.3', side: DoubleSide, own: { fall, through }, paint: `if (vSpot.y < fall) discard; vec2 e = vStuff; float rim = smoothstep(0.030, 0.026, min(min(e.x, 1.0 - e.x) * 2.6, e.y * 1.9)); diffuseColor.rgb = mix(${glsl('#fbefe4')}, ${glsl('#ea5b7e')}, rim); kind = 2; gloss = 0.1; metal = 0.0;`, shine: 'lit += diffuseColor.rgb * through * 0.075;' });
  const print = new ShaderMaterial({ uniforms: { picture, fall, shown }, vertexShader: 'varying vec2 at; varying float y; void main() { at = uv; y = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 at; varying float y; uniform sampler2D picture; uniform float fall, shown; ${TRUE} void main() { if (y < fall || shown < 0.5) discard; gl_FragColor = vec4(back(texture2D(picture, at).rgb), 1.0); }` });
  return {
    picture, shown, get all() { return all; },
    /** 布の場所と、絵の場所（どちらも m）。z は、壁からの遠さ */
    hang(sheet: Spot | null, art: Spot | null, z: number, home: Group) {
      discard(all); all = new Group(); roll = null; home.add(all); if (!sheet || !art) return; const { x, y, w, h } = sheet; high = h; top = y + h / 2; const sheet_ = new Mesh(pane(w, h, [x, y, z], 24, 2), cloth); sheet_.receiveShadow = sheet_.castShadow = true; all.add(sheet_, new Mesh(new PlaneGeometry(art.w, art.h).translate(art.x, art.y, z + 0.003), print));
      shaded(all, looks.paint, bit(slab(w + 0.10, 0.075, 0.075, 0.016), C.paint, { at: [x, top + 0.030, z - 0.010] }, 0.5)); roll = new Group(); roll.position.set(x, y - h / 2, z); shaded(roll, looks.cloth, bit(new CylinderGeometry(1, 1, w, 28).rotateZ(Math.PI / 2), '#f6d9d2', {}, 0.12, KIND.canvas)); shaded(roll, looks.metal, bit(heartShape(0.040, 0.018), C.brass, { at: [0, -0.052, 0.012] }, 0.8, 0.92)); all.add(roll);
    },
    /** open が 1 なら、下まで下りている。巻くほど、筒が太る */
    set(open: number) { fall.value = top - high * open; if (roll) { const r = 0.017 + 0.040 * Math.sqrt(1 - open); roll.position.y = fall.value; roll.children[0].scale.set(1, r, r); } },
    drop() { discard(all); cloth.dispose(); print.dispose(); },
  };
}
export type Blind = ReturnType<typeof blind>;
