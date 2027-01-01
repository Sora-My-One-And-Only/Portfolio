import { type BufferGeometry, Color, Group, Mesh, MeshStandardMaterial, PlaneGeometry, ShaderMaterial } from 'three';
import { rest } from '../../rest';
import { dress, per, undress, worn } from '../skins';
import { stuff } from '../stuff';
import { TRIPLANAR } from '../triplanar';
import { air, SEEN, shops, turf } from './air';
import { hourAt, type Light, STEP } from './hours';
import { type Looks, looks } from './looks';
import { car, van } from './rides';
import { arcade, billboard, tank, television } from './shows';
import { lamppost, lockers, phone, vending } from './shops';
import { distance, type Shape, softly } from './skin';
import { ROW, STATIONS } from './stations';
import type { Face, Theatre, View } from './theatre';
import type { Thing } from './thing';

/** 通りに並べる、10 の旧い物（番号は stations.ts）。turn は、物の向き（ラジアン） */
const THINGS: { make: (looks: Looks, articles: number) => Promise<Thing>; turn: number }[] = [
  { make: car, turn: -0.46 }, { make: vending, turn: 0.10 }, { make: television, turn: 0 }, { make: van, turn: 0 }, { make: billboard, turn: 0 }, { make: arcade, turn: 0 }, { make: tank, turn: 0 }, { make: lockers, turn: 0 }, { make: phone, turn: -0.20 }, { make: lamppost, turn: -0.12 },
];
/** 置き場の 1 つ：物と、皮の形 */
export interface Stop { thing: Thing; shape: Shape; /** カメラを合わせる四角（通りの中の場所） */ face: Face; /** 皮までの距離（指された所を探すため。物から見た場所で測る） */ far: ReturnType<typeof distance>; turn: number }
/** 通りぜんたい：空・草・石だたみ・店と、置き去りの物。物は、要るものから順に作る */
export async function street(th: Theatre, small: boolean, articles: number) {
  const all = new Group(); th.scene.add(all); const [over, grass, stone, kit] = await Promise.all([air(), turf(small), dress('ashlar', 0.52, small ? 4 : 8), looks(small, th.env)]), behind = shops(STEP, thing => [1.45, -1.6, 1.5, 1.5, 1.5, 1.5, 1.5, -2.5, 1.62][thing]), now = hourAt(0);
  // 石だたみ：物の立つ帯。両わきの草が、縁にかぶさる
  const walk = new Mesh(new PlaneGeometry(120, 2.5).rotateX(-Math.PI / 2), stuff({ own: worn('slab', stone), head: TRIPLANAR, paint: `vec3 q_ = vec3(vWorld.x, vWorld.z, 0.0), dx_ = dFdx(q_), dy_ = dFdy(q_); vec2 k_ = ${per(stone)} * 0.80; vec3 a = textureGrad(slabArt, q_.xy * k_, dx_.xy * k_, dy_.xy * k_).rgb * ${stone.gain.toFixed(3)}; diffuseColor.rgb = a * vec3(1.02, 1.0, 0.92); gloss = 0.30; metal = 0.0;`, env: th.env, shiny: 0.35 }) as MeshStandardMaterial); walk.position.set(0, 0, 0.02); walk.receiveShadow = true;
  const soil = { turf: { value: new Color() } }, ground = new Mesh(new PlaneGeometry(400, 90).rotateX(-Math.PI / 2), new ShaderMaterial({ uniforms: soil, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `${SEEN} uniform vec3 turf; void main() { gl_FragColor = vec4(seen_(vec3(0.20, 0.31, 0.09)) * turf, 1.0); }` })); ground.position.set(0, -0.012, -24);
  all.add(over.all, behind.all, grass.all, walk, ground);
  const stops: (Stop | null)[] = Array.from({ length: STATIONS }, () => null), asked = new Map<number, Promise<Stop>>(); let gone = false;
  /** 置き場 i の物を作る（頼まれたものは、1 度だけ） */
  const make = (i: number) => { let one = asked.get(i); if (!one) asked.set(i, one = (async () => { const { make: build, turn } = THINGS[ROW[i]], thing = await build(kit, articles); await rest(); const shape = await softly(thing.wrap, rest); thing.all.position.x = i * STEP; thing.all.rotation.y = turn; thing.all.updateMatrixWorld(true); const stop: Stop = { thing, shape, face: { ...thing.face, x: i * STEP }, far: distance(thing.wrap), turn }; if (!gone) { stops[i] = stop; all.add(thing.all); } return stop; })()); return one; };
  return {
    all, stops, make, near: behind.near, grass, now, kit,
    /** at（置き場の番号。途中の値でもよい）の時刻に、光・空・草をそろえる */
    day(at: number, x: number): Light { hourAt(at, now); th.light(now, x); soil.turf.value.copy(now.turf); behind.tint(now); return now; },
    /** カメラを置き、見えるものだけを残す */
    view(view: View, aspect: number, time: number) { th.look(view, aspect); over.set(th.eye, now, view.shift, time); grass.set(th.eye, aspect, now, time); walk.position.x = Math.round(view.x); ground.position.x = view.x; const wide = 5.4 + (view.z * aspect) / 3; stops.forEach((stop, i) => { if (stop) stop.thing.all.visible = Math.abs(i * STEP - view.x) < wide; }); },
    drop() { gone = true; const seen = new Set<BufferGeometry>(); all.traverse(one => { if (one instanceof Mesh) seen.add(one.geometry as BufferGeometry); }); seen.forEach(one => one.dispose()); over.drop(); grass.drop(); behind.drop(); kit.drop(); (walk.material as MeshStandardMaterial).dispose(); (ground.material as ShaderMaterial).dispose(); undress({ stone }); },
  };
}
export type Street = Awaited<ReturnType<typeof street>>;
