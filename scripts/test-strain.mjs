import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSync } from 'esbuild';

const code = buildSync({ entryPoints: ['src/lib/strain.ts'], format: 'cjs', bundle: true, write: false }).outputFiles[0].text;
const module = { exports: {} };
new Function('module', 'exports', code)(module, module.exports);
const fresh = () => module.exports.strain(25, 30, 0.84, 0.5);

/** gap ミリ秒のコマを count 回渡して、何コマ目に、画素の割合がいくつになったかを返す。before は、渡す前の割合 */
function drops(weary, gap, count, before = 1) {
  const seen = [];
  for (let i = 1; i <= count; i++) {
    const share = weary(gap);
    if (share !== before) seen.push([i, Number(share.toFixed(3))]);
    before = share;
  }
  return seen;
}

test('軽い端末では、ときどきつかえても、景色の画素を減らさない', () => {
  const weary = fresh();
  for (let i = 0; i < 40; i++) assert.deepEqual([...drops(weary, 16.7, 20), ...drops(weary, 400, 2)], []);
});

test('重い端末では、景色の画素を減らす。とても遅い端末では、早めに、2 段まとめて', () => {
  assert.deepEqual(drops(fresh(), 40, 40), [[31, 0.84]]);
  for (const gap of [60, 98]) assert.deepEqual(drops(fresh(), gap, 15), [[11, 0.706]], `${gap} ミリ秒`);
  for (const gap of [99, 130, 600]) assert.deepEqual(drops(fresh(), gap, 15), [[13, 0.706]], `${gap} ミリ秒`);
});

test('減らしたあとは、効き目が出るまで続けて減らさず、下限より下げない', () => {
  const weary = fresh();
  const [[, share]] = drops(weary, 120, 13);
  assert.equal(share, 0.706);
  assert.deepEqual(drops(weary, 50, 60, 0.84 ** 2), []);
  drops(weary, 200, 300);
  assert.equal(weary(200), 0.5);
});
