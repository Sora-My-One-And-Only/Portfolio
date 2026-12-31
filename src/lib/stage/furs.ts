import { type BufferGeometry, DoubleSide, InstancedMesh, Mesh, type Object3D } from 'three';
import { type Hair, pelt, peltOn } from './pelt';
import { type Recipe, stuff } from './stuff';
import { FACE, KIND, PINK, type Wear } from './weave';

/** うさぎの毛ひとそろい：地の面・頭の毛・手の毛・耳・耳の毛。どの世界のうさぎ（lib/stage/doll）も、これを着る。wear には fur が要る。more は、どの材料にも足すもの（縁の光など）。tint は、色を染める GLSL（うさぎごとに毛の色を替えるとき） */
export function furs(wear: Wear, small = false, sheen = '#aebfe0', { tint = '', ...rest }: Pick<Recipe, 'own' | 'shine' | 'shaded'> & { tint?: string } = {}) {
  const more = { shaded: 0.5, ...rest };
  return {
    fur: stuff({ ...more, wear, sheen, paint: 'gloss = 0.14; metal = 0.0; diffuseColor.rgb *= 0.74;' + tint }),
    // 頭の毛。目と鼻のまわりは短く、頬は長い
    hair: pelt({ ...more, wear, long: 0.027, layers: small ? 6 : 11, lie: 1.7, sheen, grow: 'smoothstep(0.006, 0.115, near) * mix(1.25, 0.75, smoothstep(-0.10, 0.20, position.y))', start: FACE, comb: 'vec3(position.x * 0.9, -1.0, 0.55)', paint: tint }),
    paw: pelt({ ...more, wear, long: 0.012, layers: small ? 4 : 7, lie: 0.9, thick: 0.5, sheen, paint: tint }),
    down: pelt({ ...more, long: 0.011, layers: small ? 4 : 7, lie: 1.6, thick: 0.45, streak: 3.4, root: 0.66, sheet: [0.17, 0.62], comb: 'vec3(0.0)', sheen, side: DoubleSide, paint: `${tint} if (vBack > 0.5) { ${PINK} }`, grow: '(0.35 + 0.65 * smoothstep(0.0, 0.16, uv.x) * smoothstep(1.0, 0.84, uv.x)) * mix(1.0, 0.6, vBack)' }),
    ear: stuff({ ...more, side: DoubleSide, sheen, paint: `${tint} if (!gl_FrontFacing) { ${PINK} } diffuseColor.rgb *= 0.7; gloss = 0.16; metal = 0.0;` }),
  };
}
const furry = (shape: BufferGeometry) => { const uv = shape.getAttribute('uv'); for (let i = 0; i < uv.count; i += 4) if (Math.floor(uv.getY(i) / 2 + 0.01) === KIND.fur / 2) return true; return false; };
/** 毛の部品（KIND.fur）が入っている物を、下までたどって、毛を生やす */
export function groom(root: Object3D, hair: Hair) { const homes: Mesh[] = []; root.traverse(one => { if (one instanceof Mesh && !(one instanceof InstancedMesh) && furry(one.geometry as BufferGeometry)) homes.push(one); }); homes.forEach(one => peltOn(one, hair)); }
