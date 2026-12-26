import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { dice } from '../maths';
import { barrel, pole, roast } from './camp';
import { height, POND, STOPS } from './land';
import { AIR, light, stuff } from './look';
import { bit, fuse, solid } from './make';


/** 宴の食卓：丸太を割った長い机に、骨付き肉・果物・鍋・ジョッキ */
export function feast() {
  const [x, z, y] = STOPS.feast, all = new Group(), [tx, tz] = [4.1, 4.4], floor = height(x + tx, z + tz) - y, top = floor + 0.62, long = 3.6;
  const slab = new BoxGeometry(long, 0.13, 1.05, 12, 1, 5), spot = slab.getAttribute('position'); for (let i = 0; i < spot.count; i++) spot.setZ(i, spot.getZ(i) + 0.05 * Math.sin(spot.getX(i) * 5.1) * Math.sign(spot.getZ(i))); slab.computeVertexNormals();
  const mug = (a: number, b: number) => [bit(new CylinderGeometry(0.060, 0.054, 0.14, 12), '#8a5c33', { at: [tx + a, top + 0.13, tz + b] }, 0.2), bit(new SphereGeometry(0.060, 12, 8), '#fff6e0', { at: [tx + a, top + 0.20, tz + b], size: [1, 0.55, 1] }), bit(new TorusGeometry(0.042, 0.011, 5, 12), '#5a3a20', { at: [tx + a + 0.075, top + 0.13, tz + b] }, 0.2)];
  const table = fuse([
    bit(slab, (a, _b, c) => new Color('#a6763f').multiplyScalar(0.74 + 0.4 * dice(Math.round(c * 9), Math.round(a * 0.7))), { at: [tx, top, tz] }, 0.2), ...[-1.45, 1.45].flatMap(s => [-0.32, 0.32].map(k => pole([tx + s, floor - 0.1, tz + k], [tx + s * 0.95, top, tz + k * 0.8], 0.075))),
    ...mug(-1.35, 0.30), ...mug(-0.42, -0.33), ...mug(0.55, 0.36), ...mug(1.42, -0.22),
    // 大皿の果物・きのこ・魚・鍋
    bit(new CylinderGeometry(0.30, 0.20, 0.06, 20), '#c9a26a', { at: [tx + 1.05, top + 0.10, tz + 0.12] }, 0.3), ...Array.from({ length: 9 }, (_, i) => bit(new IcosahedronGeometry(0.075, 2), ['#d8452a', '#e8a12c', '#7a3f8f'][i % 3], { at: [tx + 1.05 + Math.cos(i * 2.4) * 0.15, top + 0.17 + (i > 5 ? 0.09 : 0), tz + 0.12 + Math.sin(i * 2.4) * 0.14] }, 0.6)),
    bit(new SphereGeometry(0.25, 18, 12, 0, 6.283, 1.45, 1.7), '#3c3733', { at: [tx - 0.92, top + 0.27, tz - 0.05] }, 0.5, 0.8), bit(new CylinderGeometry(0.235, 0.235, 0.02, 20), '#c4682a', { at: [tx - 0.92, top + 0.275, tz - 0.05] }, 0.6), ...[0, 1, 2, 3].map(i => bit(new SphereGeometry(0.052, 9, 7), i % 2 ? '#f0dcae' : '#7d8a3c', { at: [tx - 0.92 + Math.cos(i * 1.8) * 0.12, top + 0.30, tz - 0.05 + Math.sin(i * 1.8) * 0.12] }, 0.4)),
    ...[-0.12, 0.10].map((k, i) => bit(new SphereGeometry(0.13, 12, 8), '#8aa0a8', { at: [tx + 0.52 + i * 0.05, top + 0.10, tz - 0.30 + k * 0.4], size: [1.6, 0.35, 0.5], turn: [0, 0.4, 0] }, 0.7, 0.3)), ...[0, 1, 2, 3, 4].map(i => bit(new CylinderGeometry(0.21, 0.23, 0.30, 12), '#7a5534', { at: [tx + [-1.15, 0.05, 1.25, 2.2, -0.6][i], floor + 0.13, tz + [-0.98, -1.05, -0.98, 0.35, 1.1][i]] }, 0.1)), ...barrel([tx + 2.75, floor + 0.42, tz - 0.6]), ...barrel([tx + 3.2, floor + 0.36, tz + 0.15], 0.85), ...barrel([tx - 2.9, floor + 0.42, tz - 0.9], 0.95),
  ]);
  const joint = roast(); joint.all.position.set(tx + 0.12, top + 0.30, tz + 0.02); joint.all.rotation.y = 0.35; joint.own.doneness.value = 1; joint.all.scale.setScalar(1.15);
  all.add(solid(table, stuff()), joint.all); all.position.set(x, y, z);
  return { all, joint, /** 席（場所と、向き） */ seats: ([[-1.15, -0.98, Math.PI + 0.22], [0.05, -1.05, Math.PI - 0.05], [1.25, -0.98, Math.PI - 0.30]] as const).map(([a, b, turn]) => ({ at: new Vector3(x + tx + a, y + floor + 0.29, z + tz + b), turn })), mid: new Vector3(x + tx, y + top, z + tz) };
}

/** 池。空と、岸の色を映して、風でさざ波が立つ */
export function pond() {
  const one = new Mesh(new PlaneGeometry(POND.r * 2.9, POND.r * 2.3).rotateX(-Math.PI / 2), new ShaderMaterial({
    transparent: true, uniforms: { ...light }, vertexShader: 'varying vec3 vAt; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${AIR} uniform mediump sampler3D grain; varying vec3 vAt; float w(vec2 p, float z) { return texture(grain, vec3(p, z)).r; }
      void main() {
        vec3 v = normalize(cameraPosition - vAt); vec2 p = vAt.xz, d = vec2(0.02, 0.0); float t = time * 0.02; vec2 g = vec2(w(p * vec2(0.03, 0.07) + d.xy + t, t) - w(p * vec2(0.03, 0.07) - d.xy + t, t), w(p * vec2(0.03, 0.07) + d.yx + t, t) - w(p * vec2(0.03, 0.07) - d.yx + t, t)); vec3 n = normalize(vec3(g.x * 0.35, 1.0, g.y * 0.35)), r = reflect(-v, n);
        float f = 0.04 + 0.96 * pow(1.0 - max(0.0, dot(n, v)), 5.0), up = clamp(r.y, 0.0, 1.0); vec3 sky = mix(hazeTone * 1.05, skyTone * 1.35, smoothstep(0.0, 0.45, up)), c = mix(vec3(0.02, 0.10, 0.095) + floorTone * 0.05, sky, clamp(f * 1.25 + 0.12, 0.0, 1.0)); c += sunTone * pow(max(0.0, dot(r, sunWay)), 260.0) * 2.0;
        gl_FragColor = show(air(c, vAt)); gl_FragColor.a = 0.94;
        #include <colorspace_fragment>
      }`,
  })); one.position.set(POND.x, POND.y, POND.z); one.renderOrder = 1; return one;
}
/** 信号弾の銃：太い筒と、木の握り */
export const flaregun = () => fuse([bit(new CylinderGeometry(0.040, 0.034, 0.30, 12), '#5b5550', { at: [0, 0.12, 0] }, 0.6, 0.85), bit(new TorusGeometry(0.041, 0.009, 5, 14).rotateX(Math.PI / 2), '#c79a4a', { at: [0, 0.265, 0] }, 0.6, 0.9), bit(new CylinderGeometry(0.022, 0.028, 0.15, 8), '#6b4326', { at: [0, -0.03, 0.045], turn: [0.9, 0, 0] }, 0.25), bit(new ConeGeometry(0.018, 0.06, 5), '#e6d8b8', { at: [0, 0.03, -0.045], turn: [-1.2, 0, 0] }, 0.4)]);
