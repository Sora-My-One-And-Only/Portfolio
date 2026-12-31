import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { buildSync } from 'esbuild';

const code = buildSync({ entryPoints: ['src/lib/in-view.ts'], format: 'cjs', bundle: true, write: false }).outputFiles[0].text;

// ページが忙しいと、「まだ見えない」と「見えた」が、まとめて届く。古いほうを読むと、標志や背景が、いつまでも出てこない。
test('見えたかの知らせは、まとめて届いても、いちばん新しいものを渡す', () => {
  const module = { exports: {} };
  let report;
  class IntersectionObserver { constructor(react) { report = react; } }
  new Function('module', 'exports', 'IntersectionObserver', code)(module, module.exports, IntersectionObserver);
  const seen = [];
  module.exports.watchView(entry => seen.push(entry.isIntersecting));
  report([{ isIntersecting: false }, { isIntersecting: true }]);
  report([{ isIntersecting: true }, { isIntersecting: false }]);
  assert.deepEqual(seen, [true, false]);
});

test('先頭の 1 件だけを読む書き方を、どこにも残さない（lib/in-view.ts の watchView を使う）', () => {
  const files = readdirSync('src', { recursive: true }).map(String).filter(name => /\.(ts|tsx|js)$/.test(name));
  assert.ok(files.length > 400);
  assert.deepEqual(files.filter(name => /new IntersectionObserver\(\s*(async\s*)?\(\s*\[/.test(readFileSync(`src/${name}`, 'utf8'))), []);
});
