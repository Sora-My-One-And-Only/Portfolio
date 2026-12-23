import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYLOG_LIMIT, coverTargets, isExcludedGame, isListableGame, rankedRecords } from '../src/lib/playlog/rules.mjs';
import exclusions from '../src/content/play-exclusions.json' with { type: 'json' };

const { minListHours } = exclusions;

const record = (id, hours = minListHours) => ({
  id, hours, title: id, platform: 'steam', achievements: { total: 10, unlocked: 1 },
});

test('空白・大文字・商標を正規化し、タイトル中の s は保持する', () => {
  assert.ok(isExcludedGame('  SAKURA  Clicker™ '));
  assert.ok(isExcludedGame('Ｂｏｎｇｏ　Cat®'));
  assert.ok(isExcludedGame('Zup! 2'));
  assert.ok(!isExcludedGame('Akura Clicker'));
  assert.ok(!isExcludedGame('Bongo Cats'));
});

test('最低時間を含め、ソフトウェアと非表示作品は一覧から除外する', () => {
  assert.ok(isListableGame(record('Visible')));
  assert.ok(!isListableGame(record('Short', minListHours - 0.1)));
  assert.ok(!isListableGame({ ...record('Tool'), excluded: true }));
  assert.ok(!isListableGame(record('Milky   Way Idle')));
  assert.ok(!isListableGame({ ...record('No achievements'), achievements: undefined }));
});

test('実績達成率と時間の両方の上位作品にカバー画像を用意する', () => {
  const records = Array.from({ length: PLAYLOG_LIMIT + 1 }, (_, i) => record(String(i), minListHours + i));
  records[0].achievements = { total: 1, unlocked: 1 };
  const byHours = rankedRecords(records, 'hours');
  const byScore = rankedRecords(records, 'trophies');
  assert.equal(byHours.length, PLAYLOG_LIMIT);
  assert.equal(byScore.length, PLAYLOG_LIMIT);
  assert.equal(byHours[0].id, String(PLAYLOG_LIMIT));
  assert.equal(byScore[0].id, '0');
  assert.equal(byScore[1], byHours[0]);
  assert.equal(coverTargets([...records, record('Banana', 999)]).size, records.length);
  assert.equal(records[0].id, '0');
});

test('PS のトロフィーポイントが同じときはプレイ時間順', () => {
  const ps = (id, hours, gold, silver) => ({
    ...record(id, hours), platform: 'playstation', trophies: { platinum: 0, gold, silver, bronze: 0 },
  });
  const ranking = rankedRecords([ps('a', 90, 1, 0), ps('b', 99, 0, 3), ps('c', 50, 1, 1)], 'trophies');
  assert.deepEqual(ranking.map(r => r.id), ['c', 'b', 'a']);
});
