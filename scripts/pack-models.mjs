/**
 * Three.js の場面で使うモデルを、サイトに置ける大きさにまとめる：同じ質感の部品をつなげ、絵を webp に、形を細かさの足りる整数に丸めて、全体を gzip で縮める。
 * （meshopt や Draco の展開には WebAssembly が要り、サイトの CSP で止まる。gzip なら、ブラウザーに初めから入っている）
 * 元のモデルは、scripts/scenes/ の make_*.py で自分で作った物だけ（<素材の置き場所>/own/）。何をどう縮めるかは scripts/models.json。
 *
 * 使い方: node scripts/pack-models.mjs [世界 [id …]]
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, flatten, join as joined, prune, quantize, reorder, simplify, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const HOME = process.env.SCENE_ASSETS ?? 'D:/Blender-Studies/Portfolio-assets';
const [only, ...ids] = process.argv.slice(2);
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

const recipes = JSON.parse(readFileSync(join(HERE, 'models.json'), 'utf8'));
for (const [world, models] of Object.entries(recipes)) {
  if (only && only !== world) continue;
  // size は絵の長い辺（rest は、色のほかの絵の長い辺）、keep は残す面の割合、merge は、同じ質感の部品をつなげるか（形違いを 1 つずつ使う草木では、つなげない）
  for (const [id, { from, size = 1024, rest = size, keep = 1, quality = 80, merge = true }] of Object.entries(models)) {
    if (ids.length && !ids.includes(id)) continue;
    const source = join(HOME, from);
    if (!existsSync(source)) { console.warn(`${id}: ${source} がない`); continue; }
    const model = await io.read(source), root = model.getRoot();
    const shrink = (side, slots) => textureCompress({ encoder: sharp, targetFormat: 'webp', quality, resize: [side, side], slots });
    await model.transform(
      dedup(), weld(), ...merge ? [flatten(), joined({ keepNamed: false })] : [],
      // 質感を、サイトの側で着せるモデル（質感の名前が「絵の名前#使い道」）は、絵が入っていなくても、絵を貼る場所を残す
      prune({ keepAttributes: root.listMaterials().some(one => one.getName().includes('#')) }),
      ...keep < 1 ? [simplify({ simplifier: MeshoptSimplifier, ratio: keep, error: 0.0006 })] : [],
      ...rest === size ? [shrink(size)] : [shrink(size, /^(baseColor|emissive)Texture$/), shrink(rest, /^(?!baseColor|emissive)/)],
      reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }),
    );
    const file = join(HERE, '../src/assets/models', world, `${id}.pack`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, gzipSync(await io.writeBinary(model), { level: 9 }));
    const parts = root.listMeshes().flatMap(shape => shape.listPrimitives());
    console.log(`${world}/${id} ${(statSync(source).size / 1e6).toFixed(1)} → ${(statSync(file).size / 1e6).toFixed(2)} MB, ${parts.length} parts, ${Math.round(parts.reduce((sum, part) => sum + (part.getIndices()?.getCount() ?? 0) / 3, 0) / 1000)}k triangles`);
  }
}
