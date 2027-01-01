import { BackSide, Camera, Color, DoubleSide, FrontSide, type InstancedMesh, type Light, type Material, MeshDepthMaterial, MeshDistanceMaterial, type MeshStandardMaterial, type Object3D, type Scene, type ShaderMaterial, type SkinnedMesh, Texture, WebGLRenderTarget, type WebGLRenderer } from 'three';
import { rest } from '../rest';
import { practice, settled } from './practice';

type Worn = Object3D & { material?: Material | Material[] };
/** 場面の物に着せた絵を、1 枚ずつ、先に GPU へ送っておく（はじめて描くときに、まとめて送ると、0.2〜0.4 秒、画面が止まる）。プログラムに書き足した uniform の絵も探すので、組み立てのあとに呼ぶ */
export async function send(renderer: WebGLRenderer, ...scenes: Object3D[]) {
  const all = new Set<Texture>(), keep = (value: unknown) => { for (const one of Array.isArray(value) ? value : [value]) if (one instanceof Texture && one.image && one.version > 0 && !one.isRenderTargetTexture) all.add(one); };
  for (const scene of scenes) {
    keep((scene as Scene).background);
    scene.traverse((one: Worn) => { for (const look of [one.material ?? []].flat()) { Object.values(look).forEach(keep); for (const uniforms of [(look as ShaderMaterial).uniforms, (renderer.properties.get(look) as { uniforms?: ShaderMaterial['uniforms'] }).uniforms]) for (const one of Object.values(uniforms ?? {})) keep(one?.value); } });
  }
  for (const one of all) { renderer.initTexture(one); await rest(); }
}

/** できあがったプログラムに、値の置き場所を、1 つずつ尋ねておく。はじめて描くときに尋ねると、1 つごとに GPU の返事を待つので、何十もあると、0.2 秒ほど止まる */
async function met(renderer: WebGLRenderer) {
  for (const one of [...(renderer.info.programs ?? [])] as unknown as { getUniforms: () => unknown }[]) { one.getUniforms(); await rest(); }
}

/** 場面の物に、別の質感を着せたとしたら要るプログラムを頼む（物には触れない）。under は、そのとき点いている明かりと霧を決める場面 */
function asked(renderer: WebGLRenderer, scene: Object3D, camera: Camera, under: Object3D, wear: (one: Worn) => Material[]) {
  const all: Object3D[] = []; scene.traverse((one: Worn) => { if (one.material) for (const material of wear(one)) all.push(Object.create(one, { material: { value: material } }) as Object3D); });
  renderer.compile({ traverse: (each: (one: Object3D) => void) => all.forEach(each), traverseVisible() {} } as unknown as Scene, camera, under as Scene);
}
const sides = { [FrontSide]: BackSide, [BackSide]: FrontSide, [DoubleSide]: DoubleSide } as const;
const every = new Camera(); every.layers.enableAll();
/** 影だけを落とす、数に入らない明かり。はじめの 1 コマの影は、明かりを 1 つも数えていないのに、影はある、という状態で描かれる */
const shade = { isLight: true, castShadow: true, color: new Color(), intensity: 0, layers: every.layers } as unknown as Object3D;
/** いま点いていて、このカメラに届く明かり。数が変わると、どのプログラムも別の物になる */
const lit = (scene: Object3D, camera: Camera) => { const all: Light[] = []; scene.traverseVisible(one => { if ((one as Light).isLight && one.layers.test(camera.layers)) all.push(one as Light); }); return all; };
/** 影の下描きに使うプログラムも頼んでおく。compile は、物が着ている質感の分しか頼まないので、影のある場面では、はじめの 1 コマで、2〜4 つを組み立てて止まる。three.js の WebGLShadowMap と、同じ決め方にする。lamps は、その場面を、1 つ前に描いたときの明かり（影は、明かりを数え直す前に描かれる） */
function shaded(renderer: WebGLRenderer, scene: Object3D, lamps: Light[]) {
  const rounds = [...new Set(lit(scene, every).filter(one => one.castShadow).map(one => one.type.startsWith('Point')))]; if (!renderer.shadowMap.enabled || !rounds.length) return;
  const under = Object.create(scene, { fog: { value: null }, environment: { value: null }, traverseVisible: { value: (each: (one: Object3D) => void) => [shade, ...lamps].forEach(each) } }) as Object3D;
  const made = new Map<string, Material>(), known = new Set<string>(), was = renderer.getRenderTarget(), to = new WebGLRenderTarget(1, 1); renderer.setRenderTarget(to);
  asked(renderer, scene, every, under, one => (!one.castShadow ? [] : [one.material ?? []].flat().flatMap(look => rounds.flatMap(round => {
    const { map = null, alphaMap = null, shadowSide, side, alphaTest, alphaToCoverage } = look as MeshStandardMaterial, own = round ? one.customDistanceMaterial : one.customDepthMaterial, options = { side: shadowSide ?? sides[side], map, alphaMap, alphaTest: alphaToCoverage ? 0.5 : alphaTest };
    const wear = `${own?.uuid ?? round} ${options.side} ${map?.uuid} ${alphaMap?.uuid} ${options.alphaTest}`, { isInstancedMesh, instanceColor, isSkinnedMesh, geometry } = one as Worn & Partial<InstancedMesh & SkinnedMesh>, name = `${wear} ${isInstancedMesh} ${!!instanceColor} ${isSkinnedMesh} ${!!geometry?.attributes.normal} ${Object.keys(geometry?.morphAttributes ?? {})}`; if (known.has(name)) return []; known.add(name);
    return [made.get(wear) ?? made.set(wear, own ? Object.assign(own, options) : round ? new MeshDistanceMaterial(options) : new MeshDepthMaterial(options)).get(wear)!];
  }))));
  renderer.setRenderTarget(was); to.dispose();
}

/** 場面で使うプログラムを、1 場面ずつ、間に画面を描かせながら頼み、できあがるのを待ってから、絵も 1 枚ずつ送っておく */
export async function built(renderer: WebGLRenderer, scenes: [scene: Object3D, camera: Camera][]) {
  for (const [scene, camera] of scenes) { renderer.compile(scene, camera); shaded(renderer, scene, lit(scene, camera)); await rest(); }
  await settled(renderer); await met(renderer); await send(renderer, ...scenes.map(([scene]) => scene));
}

/** practice で、描くのに使うプログラムを組み立てたあと、そこで描いた場面の絵も、1 枚ずつ送っておく。このあとの、はじめての 1 コマが、軽くなる */
export async function prepared(renderer: WebGLRenderer, draw: () => void) {
  const last = new Map<Object3D, Light[]>(), known = new Set<string>(), once = (scene: Object3D, lamps: Light[]) => { const name = `${scene.uuid} ${lamps.map(one => `${one.type}${one.castShadow}`).sort()}`; if (!known.has(name)) { known.add(name); shaded(renderer, scene, lamps); } };
  await practice(renderer, () => {
    const { render } = renderer;
    renderer.render = (scene, camera) => {
      const over = (scene as Scene).overrideMaterial, had = last.get(scene); if (had) once(scene, had); last.set(scene, lit(scene, camera));
      if (over) asked(renderer, scene, camera, scene, () => [over]); else render.call(renderer, scene, camera);
    };
    try { draw(); } finally { renderer.render = render; }
    last.forEach((lamps, scene) => once(scene, lamps));
  });
  await met(renderer); await send(renderer, ...last.keys());
}
