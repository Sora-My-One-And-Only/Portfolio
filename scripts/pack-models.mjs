/**
 * Three.js の場面で使うモデルを、サイトに置ける大きさにまとめる：古い質感の書き方を直し、同じ質感の部品をつなげ、絵を webp に、形を細かさの足りる整数に丸めて、全体を gzip で縮める。
 * （meshopt や Draco の展開には WebAssembly が要り、サイトの CSP で止まる。gzip なら、ブラウザーに初めから入っている）
 * 元のモデルは、scripts/scenes/ の make_*.py で自分で作った物（<素材の置き場所>/own/）。何をどう縮めるかは scripts/models.json。
 *
 * 使い方: node scripts/pack-models.mjs [世界 [id …]]
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, flatten, join as joined, metalRough, prune, quantize, reorder, simplify, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const HOME = process.env.SCENE_ASSETS ?? 'D:/Blender-Studies/Portfolio-assets';
const [only, ...ids] = process.argv.slice(2);
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

/** 発光の絵として入っている葉（地が黒い）を、切り抜いた色の絵に直す。plain に書いた質感は、絵を外して 1 色にする。swap は、色の絵がどれも発光に入っているモデルを、shine に書いた質感のほか、ふつうの色に戻す */
async function dress(material, leaves, plain, swap, shine) {
  const name = material.getName(), old = material.getExtension('KHR_materials_pbrSpecularGlossiness');
  const flat = Object.entries(plain).find(([word]) => name.includes(word));
  const leaf = leaves.some(word => name.includes(word));
  if (swap && !flat && !shine.some(word => name.includes(word)) && material.getEmissiveTexture()) {
    old?.dispose();
    const art = material.getEmissiveTexture(), seat = material.getEmissiveTextureInfo().getTexCoord();
    material.setEmissiveTexture(null).setEmissiveFactor([0, 0, 0]).setMetallicFactor(0).setRoughnessFactor(0.85).setBaseColorTexture(art).setBaseColorFactor([1, 1, 1, 1]);
    material.getBaseColorTextureInfo().setTexCoord(seat);
    return;
  }
  if (!flat && !leaf) return;
  const art = material.getEmissiveTexture(), seat = material.getEmissiveTextureInfo()?.getTexCoord() ?? 0;
  if (old) { old.dispose(); }
  material.setEmissiveTexture(null).setEmissiveFactor([0, 0, 0]).setMetallicFactor(0).setRoughnessFactor(1);
  if (flat) { material.setBaseColorTexture(null).setBaseColorFactor([...flat[1], 1]); return; }
  const { data, info } = await sharp(art.getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const cut = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    const [r, g, b] = data.subarray(i * 3, i * 3 + 3);
    cut.set([r, g, b, Math.min(255, Math.max(0, (Math.max(r, g, b) - 14) * 9))], i * 4);
  }
  art.setImage(await sharp(cut, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer()).setMimeType('image/png');
  material.setBaseColorTexture(art).setBaseColorFactor([1, 1, 1, 1]).setAlphaMode('MASK').setDoubleSided(true);
  material.getBaseColorTextureInfo().setTexCoord(seat);
}

/** 面の向きの入っていない形に、となりとなめらかにつながる向きを付ける */
function smooth(model) {
  for (const shape of model.getRoot().listMeshes()) for (const part of shape.listPrimitives()) {
    const [spots, order] = [part.getAttribute('POSITION'), part.getIndices()];
    if (part.getAttribute('NORMAL') || !order) continue;
    const [at, way] = [spots.getArray(), new Float32Array(spots.getCount() * 3)], list = order.getArray();
    for (let i = 0; i < list.length; i += 3) {
      const [a, b, c] = [list[i] * 3, list[i + 1] * 3, list[i + 2] * 3];
      const [ux, uy, uz, vx, vy, vz] = [at[b] - at[a], at[b + 1] - at[a + 1], at[b + 2] - at[a + 2], at[c] - at[a], at[c + 1] - at[a + 1], at[c + 2] - at[a + 2]];
      const face = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      for (const k of [a, b, c]) for (let j = 0; j < 3; j++) way[k + j] += face[j];
    }
    for (let i = 0; i < way.length; i += 3) { const long = Math.hypot(way[i], way[i + 1], way[i + 2]) || 1; for (let j = 0; j < 3; j++) way[i + j] /= long; }
    part.setAttribute('NORMAL', model.createAccessor().setType('VEC3').setArray(way).setBuffer(spots.getBuffer()));
  }
}

const recipes = JSON.parse(readFileSync(join(HERE, 'models.json'), 'utf8'));
for (const [world, models] of Object.entries(recipes)) {
  if (only && only !== world) continue;
  for (const [id, { from = `models-cc/${id}.glb`, drop = [], keep, parts: named, leaves = [], plain = {}, swap = false, shine = [], size = 1024, sizes = {}, ratio, error = 0.002, quality = 80, merge = true, bits = 14 }] of Object.entries(models)) {
    if (ids.length && !ids.includes(id)) continue;
    const source = join(HOME, from);
    if (!existsSync(source)) { console.warn(`${id}: ${source} がない`); continue; }
    const model = await io.read(source), root = model.getRoot();
    for (const one of root.listAnimations()) one.dispose();
    const out = name => drop.some(word => name.includes(word)) || (keep && !keep.some(word => name.includes(word)));
    for (const shape of root.listMeshes()) for (const part of shape.listPrimitives()) if (out(part.getMaterial()?.getName() ?? '')) part.dispose();
    for (const one of root.listMaterials()) {
      await dress(one, leaves, plain, swap, shine);
      // 明かりを受けない質感（写真から起こした物に多い）は、場面の明かりを受けるように直す
      const bare = one.getExtension('KHR_materials_unlit');
      if (bare) { bare.dispose(); one.setMetallicFactor(0).setRoughnessFactor(0.95); }
    }
    if (named) for (const one of root.listNodes()) if (one.getMesh() && !named.some(word => one.getName().includes(word))) one.dispose();
    const steps = [metalRough(), dedup(), weld()];
    if (merge) steps.push(flatten(), joined({ keepNamed: false }));
    if (ratio) steps.push(simplify({ simplifier: MeshoptSimplifier, ratio, error }));
    steps.push(smooth);
    steps.push(prune());
    for (const [word, wide] of Object.entries(sizes)) steps.push(textureCompress({ encoder: sharp, targetFormat: 'webp', quality, resize: [wide, wide], pattern: new RegExp(word) }));
    steps.push(textureCompress({ encoder: sharp, targetFormat: 'webp', quality, resize: [size, size] }), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: bits, quantizeNormal: 8, quantizeTexcoord: 12 }));
    await model.transform(...steps);
    const file = join(HERE, '../src/assets/models', world, `${id}.pack`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, gzipSync(await io.writeBinary(model), { level: 9 }));
    const parts = root.listMeshes().flatMap(shape => shape.listPrimitives());
    console.log(`${world}/${id} ${(statSync(source).size / 1e6).toFixed(1)} → ${(statSync(file).size / 1e6).toFixed(2)} MB, ${parts.length} parts, ${Math.round(parts.reduce((sum, part) => sum + (part.getIndices()?.getCount() ?? 0) / 3, 0) / 1000)}k triangles`);
  }
}
