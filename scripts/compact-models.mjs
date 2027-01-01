// node scripts/compact-models.mjs — 各モデル内の絵を縮める。背景用には三角形も間引く。
// 参照する頂点の値、節点、質感名、アニメーションはそのまま。
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { strict as assert } from 'node:assert';
import sharp from 'sharp';
import { MeshoptSimplifier } from 'meshoptimizer';
await MeshoptSimplifier.ready;

const align4 = n => (n + 3) & ~3;
// 面を間引いたあと、どこからも使われない頂点だけを省く。共有領域、変形、骨格は触らない。
function reclaim(json, bin, areas) {
  if (json.skins?.length || json.animations?.length) return;
  const all = json.meshes.flatMap(m => m.primitives);
  for (const p of all) {
    if (p.indices == null || p.targets || p.extensions || all.some(q => q !== p && q.indices === p.indices)) continue;
    const ix = json.accessors[p.indices], ids = Object.values(p.attributes), pos = json.accessors[p.attributes.POSITION];
    const v = pos.bufferView, view = json.bufferViews[v], stride = view.byteStride;
    if (!stride || !areas.has(ix.bufferView) || view.target !== 34962 || pos.componentType !== 5122) continue;
    if (all.some(q => q !== p && Object.values(q.attributes).some(a => ids.includes(a)))) continue;
    if (json.accessors.some((a, id) => (a.bufferView === v) !== ids.includes(id))) continue;
    if (ids.some(id => {
      const a = json.accessors[id];
      return a.sparse || a.count !== pos.count || (a.byteOffset ?? 0) >= stride || (a !== pos && (a.min || a.max));
    })) continue;
    const index = areas.get(ix.bufferView), bytes = ix.componentType === 5123 ? 2 : 4;
    const rows = bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
    const used = new Uint8Array(pos.count), move = new Uint32Array(pos.count);
    for (let i = 0; i < ix.count; i++) used[index.readUIntLE(ix.byteOffset + i * bytes, bytes)] = 1;
    // 両端も残す。モデルの大きさから求める当たり判定と画角を変えない。
    if (pos.min && pos.max) {
      for (let c = 0; c < 3; c++) for (const limit of [pos.min[c], pos.max[c]]) {
        for (let i = 0; i < pos.count; i++) if (rows.readInt16LE(i * stride + (pos.byteOffset ?? 0) + c * 2) === limit) {
          used[i] = 1;
          break;
        }
      }
    }
    const kept = used.reduce((a, b) => a + b, 0);
    if (kept === pos.count || !kept) continue;
    const next = Buffer.alloc(kept * stride);
    let target = 0;
    for (let i = 0; i < pos.count; i++) if (used[i]) {
      rows.copy(next, target * stride, i * stride, (i + 1) * stride);
      move[i] = target++;
    }
    let lo = kept, hi = 0;
    for (let i = 0; i < ix.count; i++) {
      const at = ix.byteOffset + i * bytes, old = index.readUIntLE(at, bytes);
      assert.ok(old < pos.count && used[old]);
      const n = move[old];
      lo = Math.min(lo, n); hi = Math.max(hi, n);
      index.writeUIntLE(n, at, bytes);
    }
    ix.min = [lo]; ix.max = [hi];
    for (const id of ids) json.accessors[id].count = kept;
    areas.set(v, next);
  }
}

// 三角形のインデックスだけを置き換える。別の部品と同じ領域を使う場合は、
// すべての参照がインデックスであることを確認してから、順に詰め直す。
function thinner(json, bin) {
  const areas = new Map(), parts = new Map();
  let full = 0, reduced = 0;
  for (const part of json.meshes.flatMap(mesh => mesh.primitives)) {
    if (part.indices == null || (part.mode ?? 4) !== 4) continue;
    parts.set(part.indices, part.attributes.POSITION);
  }
  for (const [n, view] of json.bufferViews.entries()) {
    if (view.byteStride || view.target !== 34963) continue;
    const list = json.accessors.flatMap((a, i) => a.bufferView === n ? [i] : []);
    if (!list.length || list.some(i => !parts.has(i))) continue;
    let offset = 0;
    const blocks = [];
    for (const i of list) {
      const ix = json.accessors[i], pos = json.accessors[parts.get(i)], stride = json.bufferViews[pos.bufferView];
      assert.equal(ix.type, 'SCALAR');
      assert.ok([5123,5125].includes(ix.componentType));
      const bytes = ix.componentType === 5123 ? 2 : 4;
      const start = (view.byteOffset ?? 0) + (ix.byteOffset ?? 0);
      const input = bin.subarray(start, start + ix.count * bytes);
      let block = input;
      full += ix.count;
      if (ix.count >= 1800 && pos.componentType === 5122 && !pos.sparse && !ix.sparse) {
        const xyz = new Float32Array(3 * pos.count);
        const from = (stride.byteOffset ?? 0) + (pos.byteOffset ?? 0);
        for (let k = 0; k < pos.count; k++) for (let c = 0; c < 3; c++)
          xyz[k * 3 + c] = bin.readInt16LE(from + k * (stride.byteStride ?? 6) + 2 * c);
        const original = Uint32Array.from({length: ix.count}, (_, k) => input.readUIntLE(k * bytes, bytes));
        const [out] = MeshoptSimplifier.simplify(original, xyz, 3, 3 * Math.floor(ix.count * 0.36 / 3), 0.006, ['Permissive']);
        if (out.length >= 3 && out.length < ix.count) {
          ix.count = out.length;
          let lo = pos.count, hi = 0;
          block = Buffer.alloc(ix.count * bytes);
          out.forEach((v, k) => {
            assert.ok(v < pos.count);
            lo = Math.min(lo, v); hi = Math.max(hi, v);
            block.writeUIntLE(v, k * bytes, bytes);
          });
          ix.min = [lo]; ix.max = [hi];
        }
      }
      ix.byteOffset = offset;
      blocks.push(block, Buffer.alloc(align4(block.length) - block.length));
      offset += align4(block.length);
      reduced += ix.count;
    }
    areas.set(n, Buffer.concat(blocks));
  }
  return {areas, full, reduced};
}

async function compact(file, side, simplify = false) {
  const data = gunzipSync(readFileSync('src/assets/models/'+file+'.pack'));
  const offset = data.readUInt32LE(12) + 20;
  assert.equal(data.toString('ascii',0,4),'glTF');
  assert.equal(data.readUInt32LE(4),2);
  const json = JSON.parse(data.toString('utf8',20,offset));
  assert.equal(json.buffers.length,1);
  const images = new Set((json.images ?? []).map(image=>{
    assert.equal(image.mimeType,'image/webp');
    return image.bufferView;
  }));
  const {areas, full, reduced} = simplify ? thinner(json, data.subarray(offset + 8)) : { areas: new Map() };
  if (simplify && !/^outer\/(home|terrace|geode|reef)$/.test(file)) reclaim(json, data.subarray(offset + 8), areas);
  const body = [];
  let bytes=0;
  for (const [i,part] of json.bufferViews.entries()) {
    const start=offset+8+(part.byteOffset??0);
    let raw=data.subarray(start,start+part.byteLength);
    assert.equal(raw.length,part.byteLength);
    if (areas.has(i)) raw = areas.get(i);
    if(images.has(i)){
      const smaller=await sharp(raw).resize(side,side,{fit:'inside',withoutEnlargement:true}).webp({quality:75,alphaQuality:88}).toBuffer();
      if(smaller.length<raw.length)raw=smaller;
    }
    part.byteOffset=bytes;
    part.byteLength=raw.length;
    body.push(raw, Buffer.alloc(align4(raw.length)-raw.length));
    bytes+=align4(raw.length);
  }
  json.buffers[0].byteLength=bytes;
  const description=Buffer.from(JSON.stringify(json));
  const head=Buffer.alloc(align4(description.length)+20,32);
  head.write('glTF'); head.writeUInt32LE(2,4); head.writeUInt32LE(head.length+8+bytes,8);
  head.writeUInt32LE(head.length-20,12); head.write('JSON',16); description.copy(head,20);
  const bin=Buffer.alloc(8);
  bin.writeUInt32LE(bytes); bin.write('BIN',4);
  const result=gzipSync(Buffer.concat([head,bin,...body]),{level:9});
  if (simplify && result.length > 0.9 * readFileSync('src/assets/models/'+file+'.pack').length && reduced > full * 0.8) return;
  mkdirSync('src/assets/compact/'+file.split('/')[0],{recursive:true});
  writeFileSync('src/assets/compact/'+file+'.pack',result);
  console.log(file,result.length,full,reduced);
}
for(const id of ['reader','giraffe','strands']) await compact('last/'+id, id==='strands'?256:512);
for (const dir of ['rescue','outer','portal','trees']) {
  for (const name of readdirSync('src/assets/models/' + dir).filter(n => n.endsWith('.pack'))) {
    if (dir === 'trees' && !['bare.pack','twisted.pack','litter.pack'].includes(name)) continue;
    // かばんは、升目の筋と縫い目が細く、面を間引くと切れる。絵を持たないので、縮める物もない。もとのまま使う
    if (dir === 'rescue' && ['tray.pack','lid.pack'].includes(name)) continue;
    // タイプライターは、キーのまとまりを頂点の連結から復元するので、もとの全ての面を使う。救急箱と弾の箱は、間引くと、十字と字がつぶれる
    await compact(dir + '/' + name.slice(0, -5), 384, dir !== 'rescue' || !['typewriter.pack','medkit.pack','shells.pack'].includes(name));
  }
}
