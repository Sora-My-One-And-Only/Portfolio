import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { buildSync } from 'esbuild';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);

function load() {
  const code = buildSync({
    stdin: {
      resolveDir: process.cwd(),
      contents: `
        export * from './src/lib/omote';
        export * from './src/content/omote/talk';
        export { RABBIT } from './src/content/omote/rabbit';
        export * from './src/content/omote/nightmare';
        export * from './src/lib/miscall';
        export * from './src/lib/spill';
        export * from './src/content/omote/haunts';
        export * from './src/content/omote/otherside';
        export * from './src/content/omote/otherside/profile';
        export * from './src/content/omote/otherside/works';
        export * from './src/content/omote/otherside/articles';
        export { PROFILE_QA } from './src/content/profile/qa';
        export { DESIGN_SKILLS } from './src/content/profile/skills';
        export { createBag } from './src/lib/shuffle';
        export { listedArticle } from './src/lib/omote-sealed';
        export * from './src/lib/prodding';
        export * from './src/lib/director';
        export * from './src/lib/page-stir';
        export * from './src/content/omote/page-fx';
        export * from './src/lib/away-knocks';
        export * from './src/lib/scars';
        export * from './src/lib/far-figure';
        export * from './src/lib/forewarning';
        export * from './src/lib/pokes';
        export * from './src/lib/rabbit-memory';
        export { freshStart } from './src/lib/fresh-start';
        export { POKES, MILESTONES } from './src/content/omote/pokes';
        export { FOREWARNING } from './src/content/omote/forewarning';
        export { SELECTED } from './src/content/omote/selected';
        export { MEMORY_TALK, recall } from './src/content/omote/recollections';
        export * from './src/lib/knocks';
        export * from './src/content/omote/copy';
        export { PROFILE_WORDS } from './src/content/omote/profile-words';
        export { PROFILE_COPY } from './src/content/profile';
        export * from './src/content/omote/checkpoints';
        export * from './src/content/omote/visitor';
        export * from './src/content/omote/regulars';
        export * from './src/content/omote/plea';
        export * from './src/content/omote/habits';
        export * from './src/content/omote/meta';
        export * from './src/content/omote/leads';
        export * from './src/lib/visitor-traces';
        export * from './src/lib/audio/heartbeat';
        export * from './src/lib/audio/breathing';
        export * from './src/lib/melt';
        export * from './src/lib/drips';
        export * from './src/lib/debris';
        export * from './src/lib/pounding';
        export * from './src/lib/broken-line';
        export * from './src/lib/vacancy';
        export * from './src/lib/nightmare';
        export * from './src/content/omote/nightmare';
        export { createBlob } from './src/lib/blob';
        export { boxLevels } from './src/lib/audio/music-box';
        export { DEFAULT_VOLUME, masterGain } from './src/lib/audio/master';
        export { nightmareLevels } from './src/lib/audio/nightmare-music';
        export * from './src/lib/omens';
        export * from './src/content/omote/omens';
        export * from './src/lib/lamp';
        export * from './src/lib/odd-depth';
        export * from './src/lib/dread';
        export * from './src/lib/stains';
        export { GAME_ANALYSES } from './src/content/game-analysis';
        export * from './src/lib/audio/day-music';
        export * from './src/lib/audio/day-tracks';
        export { humLevels } from './src/lib/audio/omote-hum';
        export { welcomeFiles, welcomeTimes } from './src/lib/audio/welcome';
        export { finaleFiles } from './src/lib/audio/finale-sounds';
        export * as finale from './src/lib/finale/score';
        export * as shards from './src/lib/finale/shatter';
        export * as gazes from './src/lib/rabbit-gaze';
        export { rise } from './src/lib/rabbit-fx/ridges';
        export { storm } from './src/lib/rabbit-fx/signal';
        export { yaw } from './src/lib/rabbit-fx/layers';
        export { withRare } from './src/lib/shuffle';
        export { TEMPERS, createDeal, orderOf } from './src/lib/tempers/deal';
        export { scrawl, tally } from './src/lib/pencil';
        export { cuts } from './src/lib/tear';
        export { TURN_WAYS, turnOf } from './src/lib/turned';
        export * as universe from './src/lib/finale/universe';
        export { curtain } from './src/lib/curtain';
        export { WARNING } from './src/content/omote/warning';
        export * from './src/components/omote/OmoteEntrance';
        export * from './src/lib/ghostwriter';
        export { USED_BUTTONS, WRITING_OFFER } from './src/content/omote/contact-words';
        export * from './src/lib/abyss';
        export { skyOf } from './src/lib/visitor-weather';
        export * from './src/content/omote/weather';
        export * from './src/content/omote/misreadings';
        export { misreadIn } from './src/lib/illusions';
        export * from './src/hooks/useHeartbeat';
        export * from './src/lib/visitor-habits';
        export * from './src/content/omote/fragments';
        export * from './src/lib/pen';
        export * from './src/lib/button-tricks';
        export * from './src/lib/omote-visitor';
        export * from './src/lib/typing';
        export * from './src/lib/omote-whispers';
        export * from './src/content/omote/whispers';
        export * from './src/lib/omote-sealed';
        export * from './src/lib/redact';
        export * from './src/components/omote/sheets/OmoteSheet';
        export * from './src/components/omote/OmoteSite';
      `,
    },
    bundle: true, write: false, platform: 'node', format: 'cjs', jsx: 'automatic', packages: 'external',
    loader: { '.jpg': 'dataurl', '.webp': 'dataurl' },
    define: { 'import.meta.env': '{"BASE_URL":"./","MODE":"production","DEV":false}', 'import.meta.url': '"file:///site/"' },
  }).outputFiles[0].text;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', code)(require, module, module.exports);
  return module.exports;
}

const omote = load();
const LOCALES = ['ja', 'zh', 'en'];

test('うさぎの名前は、大文字・小文字・全角・かなのどれでも通る', () => {
  for (const name of ['SORA', 'sora', ' Sora ', 'ＳＯＲＡ', 'そら', 'ソラ']) assert.ok(omote.isRabbitName(name), name);
  for (const name of ['', 'SOR', 'ARSO', 'SORAA', 'luna']) assert.ok(!omote.isRabbitName(name), name);
});

test('4 つの章の文字を順に並べると名前になる', () => {
  assert.ok(omote.isRabbitName(omote.SIGNS.map(sign => sign.letter).join('')));
});

const context = { stage: 'home', visits: 1, hour: 12, returned: 0, seen: [], fresh: '', freshPoster: false, mark: '', finished: false, answer: '', visitor: { name: '', from: '' }, asking: {} };
const BOTH = { name: { way: 'first', turn: 0 }, from: { way: 'first', turn: 0 } };
const beatsOf = (locale, change = {}) => omote.coverTalk(locale, { ...context, ...change });
const talkOf = (...args) => beatsOf(...args).map(beat => beat.say).join('\n');

test('うさぎの話は、訪問回数・時刻・前の答えで変わる', () => {
  for (const locale of LOCALES) {
    const scenes = [{}, { visits: 2 }, { returned: 1, stale: 1 }, { returned: 2, stale: 2 }, { finished: true },
      { mark: 'works' }, { visits: 2, mark: 'works' }, { visits: 2, mark: 'ending' }, { visits: 2, mark: 'answered' },
      { stage: 'puzzle' }];
    assert.equal(new Set(scenes.map(scene => talkOf(locale, scene))).size, scenes.length);
    assert.ok(talkOf(locale, { visits: 3 }).includes('3'));
    assert.notEqual(talkOf(locale, { hour: 2 }), talkOf(locale));
    // 初めての人と、まだ答えていない人には尋ねる。答えた人には、その答えを持ち出す。
    assert.ok(beatsOf(locale).some(beat => beat.ask) && beatsOf(locale, { visits: 2 }).some(beat => beat.ask));
    assert.ok(!beatsOf(locale, { visits: 2, answer: 'lost' }).some(beat => beat.ask));
    assert.equal(new Set(omote.ANSWERS.map(answer => talkOf(locale, { visits: 2, answer }))).size, omote.ANSWERS.length);
    assert.doesNotMatch(JSON.stringify(omote.TALK[locale]) + scenes.map(scene => talkOf(locale, scene)).join(''), /sora|そら|ソラ/i);
  }
});

test('最初に名前とどこから来たかを尋ね、そのあとの話でどちらも覚えている', () => {
  const visitor = { name: 'Tanaka', from: 'ACME' };
  const fields = (...args) => beatsOf(...args).map(beat => beat.field).filter(Boolean);
  for (const locale of LOCALES) {
    for (const visits of [1, 2]) assert.deepEqual(fields(locale, { visits, asking: BOTH }), ['name', 'from']);
    assert.deepEqual(fields(locale, { visits: 2, visitor }), []);
    // 答えた瞬間に、いまの台詞の位置がずれない。
    for (const visits of [1, 2]) {
      const at = scene => beatsOf(locale, { visits, asking: BOTH, ...scene }).findIndex(beat => beat.field === 'from');
      assert.equal(at({}), at({ visitor }));
    }
    const again = beatsOf(locale, { visits: 2, visitor });
    assert.deepEqual([...again[0].ask], ['me', 'notMe']);
    assert.ok(again[0].say.includes('Tanaka') && talkOf(locale, { visits: 2, visitor }).includes('ACME'));
    assert.ok(talkOf(locale, { returned: 1, seen: ['contact'], fresh: 'contact', visitor }).includes('ACME'));
    for (const scene of [{}, { returned: 1 }, { finished: true }, { stage: 'puzzle' }]) {
      assert.ok(talkOf(locale, { ...scene, visitor }).includes('Tanaka'));
    }
    assert.notEqual(omote.toldReply(locale, 'name', visitor), omote.toldReply(locale, 'name', omote.NOBODY));
  }
  // うさぎの名前（答え）を名乗られても、画面には出さない。
  assert.equal(omote.cleanField('name', ' Sora '), omote.LOST_NAME);
  assert.equal(omote.cleanField('name', '  山田   太郎 '), '山田 太郎');
  assert.equal([...omote.cleanField('from', 'あ'.repeat(99))].length, omote.VISITOR_LIMIT.from);
});

test('教えてもらったことは二度と尋ねず、断った人には「今日なら」と、来るたびに言い方を変えて聞く', () => {
  const asked = (change = {}) => ({ shown: { name: 0, from: 0 }, declined: { name: 0, from: 0 }, sure: false, today: [], ...change });
  const { planAsking, NOBODY } = omote;
  assert.deepEqual(planAsking(NOBODY, asked(), 1), BOTH);
  assert.deepEqual(planAsking({ name: 'Tanaka', from: 'ACME' }, asked(), 5), {});
  // 尋ねる前に帰った人・話をとばした人に、断ったことがあるとは言わない。ただ、初めて会ったようにも聞かない。
  const late = turn => ({ way: 'late', turn });
  assert.deepEqual(planAsking(NOBODY, asked(), 2), { name: late(0), from: late(0) });
  assert.deepEqual(planAsking(NOBODY, asked(), 3), { name: late(1), from: late(1) });
  assert.deepEqual(planAsking(NOBODY, asked(), 1, { reloaded: 1 }), { name: late(0), from: late(0) });
  assert.deepEqual(planAsking(NOBODY, asked({ shown: { name: 1, from: 0 }, declined: { name: 1, from: 0 } }), 3).from, late(1));
  // 「はじめから」にした人には、覚えていないふりをする。
  assert.deepEqual(planAsking(NOBODY, asked({ shown: { name: 2, from: 0 } }), 3, { pretend: true }), BOTH);
  // 同じ訪問の中では、断った人に重ねて尋ねない。次に来たら、1 つだけ聞く。
  const refused = { shown: { name: 1, from: 1 }, declined: { name: 1, from: 1 } };
  assert.deepEqual(planAsking(NOBODY, asked({ ...refused, today: ['name', 'from'] }), 1), {});
  assert.deepEqual(planAsking(NOBODY, asked(refused), 3), { name: { way: 'today', turn: 1 } });
  // その 1 つを断られたあとは、読み込み直しても、もう 1 つのほうを聞かない。
  assert.deepEqual(planAsking(NOBODY, asked({ ...refused, today: ['name'] }), 3), {});
  assert.deepEqual(planAsking({ name: 'Tanaka', from: '' }, asked(refused), 2), { from: { way: 'today', turn: 0 } });
  // 答える前に帰った人には、聞けなかったことを話す。
  assert.deepEqual(planAsking(NOBODY, asked({ shown: { name: 2, from: 0 } }), 1), { name: { way: 'unheard', turn: 1 }, from: { way: 'first', turn: 0 } });
  for (const locale of LOCALES) {
    for (const field of ['name', 'from']) {
      const lines = [omote.askLine(locale, field, BOTH.name), ...[0, 1, 2, 3].map(turn => omote.askLine(locale, field, { way: 'today', turn })), ...['unheard', 'late'].flatMap(way => [0, 1, 2].map(turn => omote.askLine(locale, field, { way, turn })))];
      assert.equal(new Set(lines).size, lines.length);
    }
    const visitor = { name: 'Tanaka', from: 'ACME' };
    // 本人だと答えた人には、もう確かめない。来るたびに、話が変わる。
    const visit = change => beatsOf(locale, { visitor, answer: 'work', sure: true, ...change });
    const talks = [2, 3, 4].map(visits => visit({ visits }));
    assert.ok(talks.flat().every(beat => !beat.ask && !beat.field));
    talks[0].forEach((_, i) => assert.equal(new Set(talks.map(beats => beats[i].say)).size, 3));
    // 読み込み直しても、初めて会ったふりはせず、答えたことも聞かない。
    const again = [1, 2, 3, 4].map(reloaded => visit({ visits: 1, reloaded }));
    assert.ok(again.flat().every(beat => !beat.ask && !beat.field));
    assert.equal(new Set(again.map(beats => beats[0].say)).size, 4);
    assert.notEqual(omote.toldReply(locale, 'name', visitor), omote.toldReply(locale, 'name', visitor, { way: 'today', turn: 0 }));
  }
});

test('名前を教えると、お礼と笑い声が、重ならずにこの順で鳴る', () => {
  for (const locale of LOCALES) {
    const files = omote.welcomeFiles(locale);
    assert.equal(files[0], `girl-voice-thanks-${locale}`);
    for (const file of files) assert.ok(existsSync(new URL(`../public/audio/omote/${file}.mp3`, import.meta.url)), file);
  }
  const lengths = [1.2, 2.5];
  const [thanks, laugh] = omote.welcomeTimes(lengths);
  assert.ok(thanks > 0 && laugh > thanks + lengths[0]);
});

test('名前を呼んだあとの幕切れ：笑い声・手形・ひび・穴・飛び出し・「みつけた」・吸い込み・大爆発が、この順に起きる', () => {
  const { finale } = omote;
  const order = [finale.LAUGH_AT, finale.FIRST_HAND, finale.CRACKS[0].at, finale.BREAK, finale.STARE, finale.RUSH, finale.GONE, finale.VOICE, finale.SUCK, finale.CLOSING, finale.BLACK, finale.OPEN, finale.BANG, finale.COOLING, finale.REVEAL, finale.LOGO, finale.END];
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  for (const locale of LOCALES) {
    const files = omote.finaleFiles(locale);
    assert.ok(files.includes(`girl-voice-found-${locale}`) && !omote.welcomeFiles(locale).includes(`girl-voice-found-${locale}`));
    for (const file of files) assert.ok(existsSync(new URL(`../public/audio/omote/${file}.mp3`, import.meta.url)), file);
  }
});

test('幕切れの手形は、だんだん速くなり、最後には画面を埋める', () => {
  const { finale } = omote;
  for (const aspect of [0.46, 1, 16 / 9, 21 / 9]) {
    const hands = finale.layHands(aspect, finale.seeded(3));
    const gaps = hands.slice(1).map((hand, i) => hand.at - hands[i].at);
    assert.ok(gaps.every((gap, i) => i === 0 || gap <= gaps[i - 1] + 1e-9) && gaps[0] > 1 && gaps.at(-1) < 0.05);
    assert.ok(hands.at(-1).at < finale.BREAK);
    // はじめの数個は、手の形が分かるように、画面の中に置く。
    for (const { x, y } of hands.slice(1, 8)) assert.ok(x > 0 && x < aspect && y > 0.1 && y < 0.9);
    assert.ok(hands.every((hand, i) => i === 0 || hand.print !== hands[i - 1].print));
    // 指先は、あらゆる向きを向く。はじめの 8 つだけでも、同じ向きにかたよらない。
    const facing = list => new Set(list.map(({ turn }) => Math.floor(((turn + Math.PI) / (2 * Math.PI)) * 4) % 4)).size;
    assert.ok(facing(hands) === 4 && facing(hands.slice(0, 8)) >= 3);
    for (let x = 0; x < 20; x++) for (let y = 0; y < 20; y++) {
      const [px, py] = [((x + 0.5) / 20) * aspect, (y + 0.5) / 20];
      assert.ok(hands.some(hand => Math.hypot(hand.x - px, hand.y - py) < hand.size * 0.5), `${aspect} ${px} ${py}`);
    }
  }
});

test('うさぎの目は、マウスのほうを向き、頭からはみ出さず、続けて回せば目も回り続ける', () => {
  const { gazes } = omote;
  const box = { left: 100, top: 50, width: 240 };
  let now = [{ ...gazes.STRAIGHT }, { ...gazes.STRAIGHT }];
  const [right] = gazes.lookAt(box, 2000, 170, now);
  const [left] = gazes.lookAt(box, -2000, 170, now);
  assert.ok(right.x > 3 && left.x < -3);
  for (let turn = 0; turn <= 720; turn += 5) {
    const angle = (turn * Math.PI) / 180;
    const next = gazes.lookAt(box, 220 + Math.cos(angle) * 400, 170 + Math.sin(angle) * 400, now);
    next.forEach((eye, i) => {
      assert.ok(Math.abs(eye.turn - now[i].turn) <= 45, '近いほうへ回る');
      assert.ok(Math.hypot(eye.x, eye.y) < 4 && eye.focus > 0.6 && eye.focus <= 1);
    });
    now = next;
  }
  assert.ok(now[0].turn > 600, `2 周したら、目も 2 周する（${now[0].turn}）`);
  assert.equal(gazes.straighten(now[0]).turn % 90, 0);
  // 目の真上では、向きを変えない
  const above = gazes.lookAt(box, 100 + 50.5 * 2, 50 + 60 * 2, now);
  assert.equal(above[0].turn, now[0].turn);
});

test('画布に描く故障は、はじめと終わりで、ふつうの姿に近い所から始まり、近い所へ戻る', () => {
  for (let i = 0; i <= 100; i++) {
    assert.ok(omote.storm(i / 100) >= 0 && omote.storm(i / 100) <= 1);
    assert.ok(omote.rise(i / 100) > -0.2 && omote.rise(i / 100) < 2.4);
  }
  assert.equal(omote.rise(0), 0);
  assert.ok(Math.abs(omote.rise(1)) < 0.2 && omote.storm(1) === 0);
});

test('立体になる故障は、ひと回りして正面へ戻り、まれにしか選ばれない', () => {
  assert.equal(omote.yaw(0), 0);
  assert.ok(Math.abs(omote.yaw(1) - Math.PI * 2) < 1e-6);
  const next = omote.withRare(() => 'usual', 'rare', [5, 9]);
  const picked = Array.from({ length: 2000 }, next);
  const at = picked.flatMap((kind, i) => (kind === 'rare' ? [i] : []));
  assert.ok(at[0] >= 5, 'はじめのうちは出てこない');
  at.slice(1).forEach((i, n) => assert.ok(i - at[n] >= 6 && i - at[n] <= 10, `間に 5〜9 回はさむ（${i - at[n] - 1}）`));
});

test('割れたかけらは、真ん中に穴を残して、画面をすき間なく覆う', () => {
  for (const aspect of [0.46, 16 / 9, 21 / 9]) {
    const pieces = omote.shards.shatter(aspect);
    const inside = ([a, b, c], [x, y]) => {
      const side = ([ax, ay], [bx, by]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax);
      const sides = [side(a, b), side(b, c), side(c, a)];
      return sides.every(value => value >= -1e-9) || sides.every(value => value <= 1e-9);
    };
    const holes = pieces.filter(piece => piece.mark === 1);
    assert.ok(holes.length > 8 && holes.length < pieces.length / 3);
    for (let x = 0; x < 24; x++) for (let y = 0; y < 24; y++) {
      const point = [((x + 0.5) / 24) * aspect, (y + 0.5) / 24];
      assert.ok(pieces.some(piece => inside(piece.corners, point)), `${aspect} ${point}`);
    }
  }
});

test('ひびは、くもの巣のようにそろわない：間隔も長さもばらばらで、どれも芯の 1 点には集まらない', () => {
  const [cx, cy] = omote.shards.middleOf(16 / 9);
  const pieces = omote.shards.shatter(16 / 9);
  const core = pieces.filter(({ corners: [a] }) => a[0] === cx && a[1] === cy);
  const angles = core.map(({ corners: [, a] }) => Math.atan2(a[1] - cy, a[0] - cx)).sort((a, b) => a - b);
  const gaps = angles.map((angle, i) => (i ? angle - angles[i - 1] : angle + Math.PI * 2 - angles.at(-1)));
  assert.ok(Math.max(...gaps) > Math.min(...gaps) * 4);
  const bare = pieces.filter(({ seams }) => seams.every(seam => seam === 0)).length;
  assert.ok(bare > pieces.length * 0.05 && bare < pieces.length * 0.7, `${bare}/${pieces.length}`);
  // 曲げても、折り重ならない（向きが変わらない）
  const turn = ([a, b, c]) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  for (let x = 0; x < 60; x++) for (let y = 0; y < 40; y++) {
    const [px, py] = [(x / 60) * (16 / 9), y / 40];
    const small = [[px, py], [px + 0.004, py], [px, py + 0.004]];
    assert.equal(turn(small.map(omote.shards.bend)), turn(small));
  }
});

test('大爆発のかけらは、勢いが尽きるまで途切れず、四方へ噴き出し続け、どの世界も見える', () => {
  const { finale, universe } = omote;
  for (let seed = 1; seed < 6; seed++) {
    const pieces = universe.pour(finale.seeded(seed));
    assert.ok(pieces.every(({ born }) => born > 0 && born <= universe.POURS));
    for (let from = 0; from + 0.4 < finale.COOLING - finale.BANG; from += 0.2) {
      const now = pieces.filter(({ born }) => born >= from && born < from + 0.4);
      // 上下左右の、どちらへも飛ぶ。
      const sides = new Set(now.map(({ angle }) => Math.floor(((angle % (Math.PI * 2)) / (Math.PI * 2)) * 4)));
      assert.ok(now.length >= 60 && sides.size === 4, `${from}`);
      // 世界がよく見える、大きなかけらも混ざる。
      assert.ok(now.some(({ group }) => group === 0), `${from}`);
    }
    for (let world = 0; world < universe.WORLDS; world++) assert.ok(pieces.some(piece => piece.group === 0 && piece.world === world));
  }
  for (const aspect of [0.46, 16 / 9]) assert.ok(universe.pieceMesh(aspect, 4).every(Number.isFinite));
});

test('大爆発の時間は、冷め始めるとゆるやかに遅くなるが、止まりも戻りもしない', () => {
  const { finale } = omote;
  const speed = now => (finale.universeAge(now + 0.005) - finale.universeAge(now - 0.005)) / 0.01;
  assert.equal(finale.universeAge(finale.BANG + 2), 2);
  for (let now = finale.BANG + 0.1; now < finale.END; now += 0.05) {
    assert.ok(speed(now) > 0.19 && speed(now) < 1.001, `${now}`);
    assert.ok(speed(now + 0.05) <= speed(now) + 1e-6, `${now}`);
  }
  // 標志が出てくるころには、表紙の宇宙と同じくらい、ゆっくりになっている。
  assert.ok(speed(finale.LOGO) < 0.21);
});

test('里版の表紙は、幕切れが覆っている間だけ待ち、宇宙・標志の順に動き出す', () => {
  const { curtain } = omote;
  const seen = [];
  // 幕切れを通らずに開いたときは、待たない。
  assert.ok(!curtain.covers('space') && !curtain.covers('mark'));
  curtain.onRaise('mark', () => seen.push('early'));
  curtain.raise('mark');
  assert.deepEqual(seen, []);
  curtain.lower();
  curtain.onRaise('mark', () => seen.push('mark'));
  curtain.onRaise('mark', () => seen.push('gone'))();
  curtain.raise('space');
  assert.ok(!curtain.covers('space') && curtain.covers('mark'));
  curtain.raise('mark');
  curtain.raise('mark');
  assert.deepEqual(seen, ['mark']);
});

test('ほかの章のかけらは、中身のある所だけを割り、章の順に吸い込まれる', () => {
  const page = { aspect: 16 / 9, tall: 1, from: 0.2, to: 0.5 };
  const marks = [{ x: 0.1, y: 0.1, width: 0.7, height: 0.8 }];
  const pieces = omote.shards.breakChapter({ ...page, marks });
  const whole = omote.shards.breakChapter({ ...page, marks: [{ x: 0, y: 0, width: 16 / 9, height: 1 }] });
  assert.ok(pieces.length > 0 && pieces.length < whole.length);
  assert.equal(omote.shards.breakChapter({ ...page, marks: [] }).length, 0);
  assert.ok(whole.every(({ mark }, i) => mark >= 0.2 && mark <= 0.5 && (i === 0 || mark >= whole[i - 1].mark)));
  // 四角い板に見えないよう、かけらの中で、水平・垂直な辺が続かない。
  const straight = whole.filter(({ corners: [, a, b] }) => Math.min(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) < 0.004);
  assert.ok(straight.length < whole.length / 4);
});

test('本文から戻ったときの話は、見た所で変わり、最後の問いを見た人にだけ「最後まで見た？」と尋ねる', () => {
  const points = omote.CHECKPOINTS.slice(0, -1);
  for (const locale of LOCALES) {
    const at = (count, change = {}) => ({ returned: 1, seen: points.slice(0, count), fresh: points[count - 1] ?? '', ...change });
    const scenes = points.map((_, i) => at(i + 1));
    assert.equal(new Set([at(0), ...scenes].map(scene => talkOf(locale, scene))).size, points.length + 1);
    assert.deepEqual(scenes.map(scene => beatsOf(locale, scene).some(beat => beat.ask)), [false, false, false, false, true]);
    // 新しく見た所がなければ、戻るたびに言うことを変える。最後の問いを見たあとも、同じ話を続けない。
    for (const [count, times] of [[0, 4], [2, 6], [5, 9]]) {
      const again = Array.from({ length: times }, (_, i) => talkOf(locale, at(count, { returned: i + 2, stale: i + 1, fresh: '' })));
      assert.equal(new Set(again).size, times);
    }
    assert.ok(!beatsOf(locale, at(5, { returned: 2, fresh: '' })).some(beat => beat.ask));
    // 次にすすめるのは、まだ見ていない最初の章。
    const { names } = omote.CHECKPOINT_TALK[locale];
    assert.ok(beatsOf(locale, at(2)).at(-1).say.includes(names.analysis));
    assert.ok(beatsOf(locale, { returned: 1, seen: ['contact'], fresh: 'contact' }).at(-1).say.includes(names.about));
    // 自己紹介を開かずに先へ進んだ人には、先の章を先にすすめる。
    assert.ok(beatsOf(locale, { returned: 1, seen: ['works'], fresh: 'works' }).at(-1).say.includes(names.analysis));
    assert.notEqual(talkOf(locale, at(2)), talkOf(locale, at(2, { answer: 'work' })));
    assert.notEqual(talkOf(locale, at(1)), talkOf(locale, at(1, { freshPoster: true })));
    assert.doesNotMatch(scenes.map(scene => talkOf(locale, scene)).join('') + talkOf(locale, { mark: 'contact' }),
      /sora|そら|ソラ|四文字|四个字母|four letters|手がかり|线索|clue/i);
  }
});

test('うさぎは、答える前は謎解きのことを話さず、答えたあとも、探すものが文字だとは明かさない', () => {
  const spoiler = /四文字|四个字母|four letters|手がかり|线索|clue/i;
  for (const locale of LOCALES) {
    for (const scene of [{}, { visits: 2 }, { returned: 1 }, { finished: true }]) assert.doesNotMatch(talkOf(locale, scene), spoiler);
    assert.doesNotMatch(omote.TALK[locale].skipped.home, spoiler);
    assert.doesNotMatch(talkOf(locale, { stage: 'puzzle' }) + omote.TALK[locale].skipped.puzzle, spoiler);
  }
});

test('悪夢のうさぎは、出だしを話してから、元に戻す方法を先頭に話し続け、抜け出そうとするたびに出だしが変わる', () => {
  assert.deepEqual(LOCALES.map(locale => omote.OMOTE_COPY[locale].closeEyes), ['目を閉じる', '闭上眼睛', 'Close your eyes']);
  for (const locale of LOCALES) {
    const scenes = Array.from({ length: omote.ENDURES }, (_, tries) => beatsOf(locale, { finished: true, tries }));
    const said = scenes.flat().map(beat => beat.say);
    assert.equal(new Set(said).size, said.length, '目を閉じるたびに、すべての台詞が変わる');
    assert.equal(new Set(omote.NIGHTMARE[locale].skipped).size, omote.ENDURES);
    for (const beats of scenes) {
      const from = beats.findIndex(beat => beat.loops);
      assert.ok(from > 0 && beats.length - from >= 6 && beats.slice(from).every(beat => beat.loops));
      assert.match(beats[from].say, /目を閉じて|闭上眼睛|close your eyes/i);
      assert.doesNotMatch(JSON.stringify(beats), /\{name\}|sora|そら|ソラ/i);
    }
  }
});

test('悪夢が終わると、何も覚えていないうさぎが、また来た人として、はじめから話し直す', () => {
  for (const locale of LOCALES) {
    for (const name of ['', '田中']) {
      const talk = omote.coverTalk(locale, {
        stage: 'home', hour: 12, visits: 2, reborn: true, returned: 0, seen: [], fresh: '', freshPoster: false,
        mark: '', finished: false, answer: '', visitor: { name, from: '' }, asking: {}, sure: true,
      });
      assert.equal(talk[0].say, omote.REGULARS[locale].again(name));
      assert.ok(talk[1].say.includes('2') && talk.length >= 4);
      assert.ok(!talk.some(({ ask }) => ask?.includes('seen')));
    }
  }
});

test('悪夢は、読み込み直しても答え直しても続き、決まった回数で終わって、二度と始まらない', () => {
  assert.deepEqual(omote.struggle({ state: 'before', tries: 0 }), { state: 'before', tries: 0 });
  let now = { state: 'during', tries: 0 };
  for (let i = 1; i < omote.ENDURES; i += 1) {
    now = omote.struggle(now);
    assert.deepEqual(now, { state: 'during', tries: i });
    omote.saveNightmare(now);
    assert.deepEqual(omote.readNightmare(), now);
  }
  now = omote.struggle(now);
  omote.saveNightmare(now);
  assert.equal(omote.readNightmare().state, 'over');
  assert.equal(omote.struggle(omote.readNightmare()).state, 'over');
  assert.equal(omote.wakeUp().state, 'over');
  omote.saveNightmare({ state: 'before', tries: 0 });
  assert.deepEqual([omote.ascent(1000, 1000), omote.ascent(1000, 0), omote.ascent(0, 0), omote.ascent(1000, 1200)], [0, 1, 1, 0]);
  const levels = [0, 0.3, 0.7, 1].map(omote.nightmareLevels);
  assert.equal(levels[0].volume, 0);
  assert.ok(levels.every((level, i) => !i || (level.volume > levels[i - 1].volume && level.cutoff > levels[i - 1].cutoff)));
});

test('手がかりは、繰り返す話の途中で色が変わり、ページの名前も、探すものが文字だとも明かさない', () => {
  const plain = /ゲーム分析|プロフィール|連絡先|表紙|文字|个人档案|游戏分析|联系方式|封面|字母|profile|analysis|contact|cover|letter|upside|sora|そら|ソラ/i;
  for (const locale of LOCALES) {
    // はじめは、ふるえる・暗くなる・手が動くといった見つけ方を言わず、場所だけを話す。呼び間違えると、その間に見つけ方が入る。
    const places = beatsOf(locale, { stage: 'puzzle' }).filter(beat => beat.loops).map(beat => beat.say);
    assert.doesNotMatch(places.join(''), /ふるえ|暗く|手が|逆さ|发抖|天黑|自己动|倒过来|shake|dark|my hand|hang by/i);
    // はじめの 1 周の終わりは、言いかけたまま切れる。間違えたあとは、もう起こさない。
    assert.deepEqual(beatsOf(locale, { stage: 'puzzle' }).map((beat, i, all) => Boolean(beat.spills) === (i === all.length - 1)).filter(ok => !ok), []);
    assert.ok(beatsOf(locale, { stage: 'puzzle', missed: true }).every(beat => !beat.spills));
    // 続きは、黒塗りの下に一瞬だけ見える、ごく短い言葉。
    for (const line of beatsOf(locale, { stage: 'puzzle' }).at(-1).spills) {
      assert.doesNotMatch(line, plain);
      assert.ok(omote.barsOf(line) >= 3 && omote.barsOf(line) <= 11, line);
    }
    const missed = beatsOf(locale, { stage: 'puzzle', missed: true }).map(beat => beat.say);
    assert.ok(places.slice(0, -1).every(line => missed.includes(line)));
    assert.ok(missed.length >= places.length + omote.SIGNS.length);
  }
  for (const [locale, missed] of LOCALES.flatMap(id => [[id, false], [id, true]])) {
    const beats = beatsOf(locale, { stage: 'puzzle', missed });
    const loop = beats.filter(beat => beat.loops);
    assert.equal(loop.length, omote.fragmentsOf('ja', missed).length);
    // 出だしは 1 度だけで、そのあとは最後まで全部、繰り返す話になる。
    assert.ok(beats.length > loop.length && beats.slice(-loop.length).every(beat => beat.loops));
    assert.doesNotMatch(loop.map(beat => beat.say).join(''), plain);
    assert.ok(loop.flatMap(beat => beat.marks).length >= omote.SIGNS.length);
    for (const { say, marks } of loop) {
      assert.doesNotMatch(say, /[【】]/);
      for (const [from, to] of marks) assert.ok(from < to && to <= [...say].length, say);
    }
  }
});

test('続けて呼び間違えるほど、返事が変わり、まわりが汚れていく', () => {
  assert.equal(omote.MISCALL_STAGES.length, omote.MISCALLS + 1);
  const decays = omote.MISCALL_STAGES.map(stage => stage.decay);
  assert.ok(decays.every((decay, i) => !i || decay >= decays[i - 1]) && decays[0] === 0);
  // 1〜2 回の間違いは、ふつうの謎解きのままにする。
  assert.equal(decays[2], 0);
  for (const locale of LOCALES) {
    const { wrong, forgot } = omote.RABBIT[locale];
    assert.equal(wrong.length, omote.MISCALLS);
    assert.equal(new Set(wrong).size, wrong.length);
    assert.doesNotMatch([...wrong, forgot].join(''), /sora|そら|ソラ|空/i);
  }
  assert.ok(omote.BEHIND_AT < omote.BEHIND_MS);
});

test('手で書く A は、1 画ずつ順に書き終わる', () => {
  assert.deepEqual(omote.penAt(0).drawn, [0, 0, 0]);
  let before = [0, 0, 0];
  for (let at = 0; !omote.penAt(at).done; at += 100) {
    const { drawn } = omote.penAt(at);
    drawn.forEach((share, i) => assert.ok(share >= before[i] && (!share || i === 0 || drawn[i - 1] === 1)));
    before = drawn;
  }
  assert.deepEqual(omote.penAt(Infinity).drawn, [1, 1, 1]);
});

test('代わりに書く A は、うさぎの申し出と笑い声のあとに、書き始める', () => {
  assert.ok(omote.OFFER_MS < omote.LAUGH_MS && omote.LAUGH_MS < omote.WRITE_MS && omote.OFFERS_AT > 1);
  for (const locale of LOCALES) assert.doesNotMatch(omote.WRITING_OFFER[locale].join(''), /sora|そら|ソラ/i);
});

test('章で話しかけてくる内容は、聞いていない組から選び、名前の要る組は名乗った人にだけ話す', () => {
  for (const [place, groups] of Object.entries(omote.WHISPERS)) {
    for (const group of groups) {
      for (const locale of LOCALES) assert.ok(group[locale].length >= 2 && group[locale].length === group.ja.length, place);
      assert.equal(new Set(LOCALES.map(locale => group[locale].join('').includes('{name}'))).size, 1, place);
    }
    assert.doesNotMatch(JSON.stringify(groups), /sora|そら|ソラ|四文字|四个字母|four letters|手がかり|线索|clue/i);
    const nameless = groups.filter(group => !JSON.stringify(group).includes('{name}')).length;
    assert.ok(nameless >= 3, place);
    // 一巡するまでは重ならず、一巡した直後も同じ組は続かない。
    const heard = Array.from({ length: nameless + 1 }, () => omote.pickWhisper(place, '').ja.join());
    assert.equal(new Set(heard.slice(0, nameless)).size, nameless, place);
    assert.notEqual(heard.at(-1), heard.at(-2));
    assert.doesNotMatch(heard.join(), /\{name\}/);
  }
  const named = Array.from({ length: 6 }, () => omote.pickWhisper('about', 'Tanaka').en.join(' '));
  assert.ok(named.some(text => text.includes('Tanaka')) && !named.join().includes('{name}'));
});

test('言いかけた言葉は、同じ部分まで消してから書き直す', () => {
  const shown = omote.typingSteps('AB xyz', 'AB cd').map(step => step.shown);
  assert.deepEqual(shown, ['', 'A', 'AB', 'AB ', 'AB c', 'AB cd', 'AB c', 'AB ', 'AB x', 'AB xy', 'AB xyz']);
  assert.equal(omote.typingSteps('……あ。').at(-1).shown, '……あ。');
  for (const locale of LOCALES) {
    const rewritten = beatsOf(locale).filter(beat => beat.draft);
    assert.equal(rewritten.length, 1);
    assert.equal(omote.typingSteps(rewritten[0].say, rewritten[0].draft).at(-1).shown, rewritten[0].say);
  }
});

test('タブの題名とリンクのプレビューに、名前（答え）を出さない', () => {
  const html = readFileSync('index.html', 'utf8');
  const shown = html.match(/<title>.*<\/title>|<meta (?:name|property)="(?:description|og:|twitter:).*>/g);
  // 題名・説明・画像がそろっていないと、アプリが本文（うさぎの台詞や伏せ字）から拾ってしまう。
  for (const key of ['name="description"', 'og:title', 'og:description', 'og:site_name', 'og:url', 'og:image"', 'twitter:title', 'twitter:description', 'twitter:image']) {
    assert.ok(shown.some(tag => tag.includes(key)), key);
  }
  // 公開先のアドレスそのものに入っている分は、隠しようがない。
  assert.doesNotMatch(shown.join('\n').replaceAll('https://sora-my-one-and-only.github.io/', ''), /sora/i);
  const intro = html.match(/<body[^>]*>[\s\S]*?<p class="sr-only">(.+?)<\/p>\s*<div id="root">/)[1];
  assert.ok(shown.some(tag => tag.includes(intro)));
  readFileSync('public/brand/share.jpg');
});

test('心臓は、知るほど速く大きくなり、問い詰められるとさらに速まる', () => {
  const steps = [[], ['works'], ['works', 'analysis', 'contact'], ['about', 'poster', 'works', 'analysis', 'contact', 'ending']]
    .map(seen => omote.heartLevels(omote.closenessOf(seen, false), 0));
  steps.push(omote.heartLevels(omote.closenessOf([], true), 0), omote.heartLevels(0.88, 0.5), omote.heartLevels(1, 1));
  for (let i = 1; i < steps.length; i++) assert.ok(steps[i].level > steps[i - 1].level || i === 5, `level ${i}`);
  assert.ok(steps[0].period > 1.1 && steps.at(-1).period > 0.45 && steps.at(-1).level < 0.3);
});

test('カードを叩く調子は、いつも 3 回で、音どうしが重ならない。1 回だけ、2 回で止まる', () => {
  for (const rhythm of omote.RHYTHMS) {
    assert.ok(rhythm.length === 3 && rhythm[0] === 0);
    // 連打の音がまとめて 1 つに間引かれず、跳ねる動きも前の分が終わりかけてから始まる。
    for (let i = 1; i < rhythm.length; i++) assert.ok(rhythm[i] - rhythm[i - 1] >= 200);
  }
  assert.equal(omote.SHORT.length, 2);
});

test('溶けた本文は、戻ることなくなめらかに流れ、垂れた筋が最後まで残ってから、時間内に全部消える', () => {
  assert.deepEqual(omote.meltAt(0), { drop: 0, faded: 0 });
  for (let t = 1; t <= omote.MELT_SECONDS; t += 1) {
    const [before, now] = [omote.meltAt(t - 1), omote.meltAt(t)];
    assert.ok(now.drop >= before.drop && now.drop - before.drop < 70 && now.faded >= before.faded);
  }
  // 上へ戻ってみた人にも、溶けて垂れている所が見える。
  const left = omote.meltAt(omote.MELT_SECONDS, omote.NEAR_SECONDS).faded;
  assert.ok(left > 0.5 && left < 0.8, String(left));
  assert.equal(omote.meltAt(omote.MELT_SECONDS, omote.MELT_END).faded, 1);
});

test('溶けるのは、いちばん上から始まり、訪問者が見ている画面が最後になる', () => {
  const starts = [0, 0.3, 0.6, 0.99, 1, 1.4].map(omote.meltFrom);
  assert.deepEqual(starts, [...starts].sort((a, b) => a - b));
  assert.equal(starts[0], omote.READ_SECONDS);
  // 見ている画面が溶け始めるころには、すぐ上も、大きく流れ落ちている。
  assert.ok(omote.meltAt(omote.NEAR_SECONDS - omote.meltFrom(0.99)).drop > omote.MELT_DROP * 0.6);
  assert.equal(starts.at(-1), omote.NEAR_SECONDS);
  assert.ok(omote.MELT_END >= omote.NEAR_SECONDS + omote.MELT_SECONDS);
});

test('はがれたかけらは、見ている画面が溶けるより先に落ち始め、だんだん増えて、止まらずに画面を通りぬける', () => {
  assert.equal(omote.fallGap(omote.READ_SECONDS), Infinity);
  assert.ok(omote.FIRST_FALL < omote.NEAR_SECONDS / 2);
  assert.ok(omote.fallGap(omote.FIRST_FALL) > omote.fallGap(20) && omote.fallGap(20) > omote.fallGap(omote.NEAR_SECONDS));
  for (let t = 0.1; t < 12; t += 0.1) assert.ok(omote.fallAt(t, 75).y > omote.fallAt(t - 0.1, 75).y);
  // 気づいて目で追える速さで落ちる。
  assert.ok(omote.fallAt(4, 125).y < 720 && omote.fallAt(14, 75).y > 720);
});

test('しずくは、通った筋を揺らさない。横の位置も、道すじのくせも、流れている間は変わらない', () => {
  const rain = new omote.Drips();
  const known = new Map();
  for (let t = 0; t < 20; t += 1 / 60) {
    rain.step(1 / 60, 1280, 720, 0.4);
    for (const drop of rain.drops) {
      const now = [drop.x, drop.phase, drop.bend].join();
      assert.equal(known.get(drop) ?? now, now);
      known.set(drop, now);
    }
  }
  assert.ok(rain.drops.some(({ run }) => run > 200));
});

test('しずくは 1 滴から始まって増え続け、数に上限があり、止めると全部流れ落ちる', () => {
  assert.equal(omote.dropGap(omote.READ_SECONDS), Infinity);
  const gaps = [omote.FIRST_DROP, 14, 20, omote.NEAR_SECONDS].map(omote.dropGap);
  assert.deepEqual(gaps, [...gaps].sort((a, b) => b - a));
  const rain = new omote.Drips();
  const counts = [];
  let landed = 0;
  for (let t = 0; t < omote.MELT_END; t += 1 / 60) {
    landed += rain.step(1 / 60, 1280, 720, omote.dropGap(t)).length;
    if (Math.abs(t - Math.round(t)) < 1 / 120) counts.push(rain.drops.length);
  }
  assert.equal(counts[Math.floor(omote.FIRST_DROP)], 0);
  assert.ok(counts[14] >= 1 && counts[14] < counts[24] && landed > 20, counts.join());
  assert.ok(Math.max(...counts) <= 280, String(Math.max(...counts)));
  assert.ok(rain.drops.every(drop => Number.isFinite(drop.x + drop.y + drop.r + drop.vy)));
  for (let t = 0; t < 12; t += 1 / 60) rain.step(1 / 60, 1280, 720, Infinity, true);
  assert.equal(rain.drops.length, 0);
});

test('断るたびに、箱を叩く調子がつまり、途中から泣き声が混ざり、最後は泣き声だけが残る', () => {
  assert.equal(omote.POUNDINGS.length, omote.PLEA_LIMIT);
  const cries = omote.POUNDINGS.map(({ cry }) => cry);
  assert.deepEqual(cries, [...cries].sort((a, b) => a - b));
  assert.ok(cries[0] === 0 && cries.at(-1) === 1 && omote.POUNDINGS.at(-1).knocks === 0);
  const busy = omote.POUNDINGS.slice(0, 3).map(({ knocks, beat, rest }) => (beat * (knocks - 1) + rest) / knocks);
  assert.deepEqual(busy, [...busy].sort((a, b) => b - a));
});

test('こわれた台詞は、いつもの言葉のまま読み上げられ、書き直しと、一瞬だけ化ける所が分かれる', () => {
  assert.deepEqual(omote.readBroken('ふつうの台詞。'), { say: 'ふつうの台詞。', draft: undefined, slips: [] });
  const { say, draft, slips } = omote.readBroken('言いかけ=>これは[いつも|本音]だよ。');
  assert.deepEqual([say, draft, slips], ['これはいつもだよ。', '言いかけ', [{ from: 3, to: 6, other: '本音' }]]);
  const line = '写真の人が、学校の廊下でカメラを見ている。';
  assert.equal(omote.readBroken(line, 0).say, line);
  const worn = omote.readBroken(line, omote.MOST_WEAR).say;
  assert.ok(worn.includes('█') && worn === omote.readBroken(line, omote.MOST_WEAR).say);
  assert.deepEqual([omote.wearOf(0, false, false), omote.wearOf(1, true, true)], [0, omote.MOST_WEAR]);
  // 印の書き間違いが、そのまま画面に出ないようにする。
  const all = [omote.WHISPERS, omote.CHECKPOINT_TALK, omote.HABITS, omote.META_TALK, omote.WEATHER_TALK, omote.DENIALS, omote.OMEN_WORDS, omote.POKES, omote.MILESTONES, omote.MEMORY_TALK, omote.FOREWARNING, omote.REGULARS];
  const lines = [];
  const collect = (value) => {
    if (typeof value === 'function') collect(value('X', 7));
    else if (typeof value === 'string') lines.push(value);
    else Object.values(value ?? {}).forEach(collect);
  };
  all.forEach(collect);
  assert.ok(lines.length > 300);
  for (const text of lines) assert.doesNotMatch(omote.readBroken(text).say, /[[\]|]|=>/, text);
});

test('表紙のうさぎは、何度目かに戻ったとき 1 回だけいなくなり、次に戻るといる', () => {
  let vacancy = omote.newVacancy();
  const seen = [];
  let returned = 0;
  for (let trip = 1; trip <= 6; trip += 1) {
    vacancy = omote.leaveCover(vacancy, returned, false);
    const vacant = omote.isVacant(vacancy, false, false);
    seen.push(vacant);
    if (vacant) vacancy = { ...vacancy, state: 'met' };
    else returned += 1;
  }
  assert.equal(seen.filter(Boolean).length, 1);
  assert.ok(!seen[0]);
  // 手がかりを聞きに戻った人と、溶けたあとの人の前からは、いなくならない。
  const due = { state: 'due', after: 2, searching: false };
  assert.ok(omote.isVacant(due, false, false) && !omote.isVacant(due, true, false) && !omote.isVacant(due, false, true));
});

test('1 回だけの異変は二度起きず、続けても起きない。そのあとのうさぎは、3 言語とも知らないふりをする', () => {
  // 間は演出係（lib/director.ts）が決める。soon のものだけは、待たずに起きる。
  const [least, most] = omote.RESTS.plain;
  assert.ok(omote.claimOmen('nav', false, 100_000));
  assert.ok(!omote.claimOmen('nav', false, 900_000));
  assert.ok(!omote.claimOmen('creep', false, 100_000 + least - 1));
  assert.ok(omote.claimOmen('peek', true, 100_001));
  assert.ok(omote.claimOmen('creep', false, 100_001 + most));
  for (const lines of Object.values(omote.DENIALS)) for (const locale of LOCALES) assert.equal(lines[locale].length, lines.ja.length);
  assert.doesNotMatch(JSON.stringify([omote.DENIALS, omote.OMEN_WORDS]), /sora|そら|ソラ|手がかり|线索|clue/i);
});

test('演出係は、起きた数だけ静かにし、山を越えたら長く休ませ、種類を増やしても回数を増やさない', () => {
  const { RESTS, PEAK, RELIEF_MS } = omote;
  // 大きいものは、小さいものが起きてからにする。
  const fresh = omote.createDirector();
  assert.ok(!fresh.claim('strong', 0) && fresh.claim('slight', 0) && !fresh.claim('slight', RESTS.slight[0] - 1));
  assert.ok(fresh.claim('strong', RESTS.slight[1]));
  const calm = omote.createDirector();
  calm.hush(5000, 0);
  assert.ok(!calm.claim('slight', 4999) && calm.claim('slight', 5000));
  // 起きたあとの静けさと、うさぎが話している間（hushed）は、別に数える。
  assert.ok(calm.hushed(4999) && !calm.hushed(5001));

  // 30 分のあいだ、20 の時計が、それぞれ 7 秒ごとに起こそうとする。
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const director = omote.createDirector(random);
  const kinds = ['slight', 'plain', 'slight', 'strong', 'plain'];
  const times = [];
  for (let now = 0; now < 1_800_000; now += 350) if (director.claim(kinds[Math.floor(random() * kinds.length)], now)) times.push(now);
  const gaps = times.slice(1).map((at, i) => at - times[i]);
  const perMinute = times.length / 30;
  assert.ok(perMinute > 1 && perMinute < 2.6, `1 分に ${perMinute} 回`);
  assert.ok(Math.min(...gaps) >= RESTS.slight[0] && Math.max(...gaps) >= RELIEF_MS);
  assert.ok(gaps.filter(gap => gap >= RELIEF_MS).length >= times.length / (PEAK + 1));
});

test('ページぜんたいの故障は、暗さに慣れてから、1 つずつ、間を空けて起き、はじめての種類だけは早めに見せる', () => {
  const { SETTLE_IN_MS, STIR_REST_MS, SAME_REST_MS, STIRS } = omote;
  const lead = omote.createDirector(() => 0.5);
  const stirs = omote.createStirs(lead);
  // 明かりがある間と、割れてすぐは起こさない。
  assert.equal(stirs.claim('draft', false, 0), 0);
  stirs.dark(true, 0);
  assert.equal(stirs.claim('draft', false, SETTLE_IN_MS - 1), 0);
  // うさぎが話している間も起こさない。
  lead.hush(1000, SETTLE_IN_MS);
  assert.equal(stirs.claim('draft', false, SETTLE_IN_MS + 999), 0);
  const from = SETTLE_IN_MS + 1000;
  assert.equal(stirs.claim('draft', false, from), 1);
  // 1 つ起きている間は、最後まで押した人への答え（sure）でも重ねない。
  assert.equal(stirs.claim('scrawl', true, from + 10), 0);
  stirs.release(from + 3000);
  assert.equal(stirs.claim('rise', false, from + 3000 + STIR_REST_MS.fresh - 1), 0);
  assert.equal(stirs.claim('rise', false, from + 3000 + STIR_REST_MS.fresh), 1);
  // 見せる前に引っこめたら、次も 1 回目のまま。
  stirs.release(from + 40_000);
  stirs.forgive('rise');
  assert.equal(stirs.claim('rise', false, from + 40_000 + STIR_REST_MS.fresh), 1);
  stirs.release(from + 90_000);
  // 同じ種類は、ずっとあとまで起きず、3 回目は、もっと空ける。
  assert.equal(stirs.claim('draft', false, from + SAME_REST_MS[0] - 1), 0);
  const second = from + SAME_REST_MS[0] + 1000;
  assert.equal(stirs.claim('draft', false, second), 2);
  stirs.release(second);
  assert.equal(stirs.claim('draft', false, second + SAME_REST_MS[1] - 1), 0);
  assert.equal(stirs.claim('draft', false, second + SAME_REST_MS[1]), 3);
  // 伸びた線の途中で別のタブへ移った人には、休みを挟まずに裂け目へつなぐ。
  stirs.hand();
  assert.equal(stirs.claim('rift', false, second + SAME_REST_MS[1] + 3500), 1);

  // どの故障にも、うさぎの言い逃れがあり、画面に出る言葉は 3 言語そろっていて、答えの名前を含まない。
  for (const stir of STIRS) assert.ok(omote.DENIALS[stir], stir);
  const facts = { left: '23:41:07', came: '23:20', times: 2, name: '', minutes: 21 };
  const words = LOCALES.map(locale => {
    const { memos, rift, titles } = omote.PAGE_FX_WORDS[locale];
    return { memos: memos.map(memo => memo('23:41', '23:20')), away: rift.away.map(round => round(facts)), back: rift.back, touched: rift.touched, titles };
  });
  for (const { memos, away, touched, titles } of words) {
    assert.deepEqual([memos.length, titles.length, touched.length, ...away.map(lines => lines.length)], [3, 3, 2, 3, 3, 3]);
    // 最後の行は、書きかけのまま止まっている。
    for (const lines of away) assert.match(lines.at(-1), /^<p>[^<]+$/);
  }
  assert.doesNotMatch(JSON.stringify(words), /sora|そら|ソラ|手がかり|线索|clue/i);
});

test('離れている人を呼ぶ音は、回ごとに、数が増え、速く、強く、間が短くなって、いつか止む', () => {
  const rounds = Array.from({ length: omote.MOST_ROUNDS }, (_, i) => omote.knockRound(i + 1));
  for (let i = 1; i < rounds.length; i++) {
    const [before, now] = [rounds[i - 1], rounds[i]];
    assert.ok(now.beats.length === before.beats.length + 1 && now.beats[1] < before.beats[1]);
    assert.ok(now.force > before.force && now.rest < before.rest);
  }
  assert.ok(rounds.at(-1).beats[1] > 0.12 && rounds.at(-1).force < 1.4);
});

test('傷あとは、並びを変えずに文字だけが抜け、先頭と、半分より多くは残る', () => {
  for (const text of ['探索の設計', '关卡设计分析', 'Level Design Notes', 'A', '']) {
    assert.equal(omote.chip(text, 0), text);
    for (let count = 1; count <= omote.MOST_SCARS; count++) {
      const [before, after] = [[...text], [...omote.chip(text, count)]];
      assert.equal(after.length, before.length);
      assert.equal(after[0], before[0]);
      const lost = before.filter((letter, i) => after[i] !== letter).length;
      assert.ok(lost <= count && lost <= before.length / 2, text);
    }
  }
  omote.leaveScar('x');
  omote.leaveScar('x');
  // 触れたその場では変わらない。
  assert.equal(omote.scarred('探索の設計', 'x'), '探索の設計');
});

test('遠くに立っているだれかは、見られて、離れるたびに近づき、最後にいなくなる', () => {
  let step = 0;
  for (let i = 0; i < omote.STANDS.length; i++) step = omote.comeCloser(step, true);
  assert.equal(step, omote.STANDS.length);
  assert.equal(omote.comeCloser(2, false), 2);
  assert.equal(omote.STANDS[omote.comeCloser(step, true) - 1], undefined);
  for (let i = 1; i < omote.STANDS.length; i++) assert.ok(omote.STANDS[i].height > omote.STANDS[i - 1].height);
});

test('うさぎを押すと、はじめはぬいぐるみらしく動き、押し続けるほど、おかしな形が混ざる', () => {
  assert.deepEqual([1, 2, 3].map(count => omote.moodAt(count, false, () => 0)), ['soft', 'soft', 'soft']);
  assert.deepEqual([omote.moodAt(6, false, () => 0), omote.moodAt(10, false, () => 0), omote.moodAt(30, true, () => 0)], ['odd', 'dark', 'odd']);
  const seen = new Set(Array.from({ length: 400 }, (_, i) => omote.answerPoke(i + 1, i + 1, false, false).shape));
  assert.equal(seen.size, Object.keys(omote.SHAPES).length);
  // 前に来たときの分も合わせた、ちょうどの回数には、話の途中でも返事をする。
  assert.equal(omote.answerPoke(4, 30, false, true).lines, omote.MILESTONES[30]);
  assert.equal(omote.answerPoke(4, 29, false, true).lines, null);
  // どの形も、最後はいつもの形に戻る。
  for (const { frames } of Object.values(omote.SHAPES)) assert.ok(['none', 'rotate(360deg)'].includes(frames.at(-1).transform));
  for (const group of [...Object.values(omote.POKES).flat(), ...Object.values(omote.MILESTONES)]) for (const locale of LOCALES) assert.equal(group[locale].length, group.ja.length);
  assert.doesNotMatch(JSON.stringify([omote.POKES, omote.MILESTONES, omote.FOREWARNING, omote.SELECTED]), /sora|そら|ソラ|空|手がかり|线索|clue/i);
});

test('うさぎは、前に来たときのことを覚えていて、少しずつ話し、答えに近い名前は覚えない', () => {
  const past = {
    pokes: 12, minutes: 30, leaves: 4, touched: 3, calls: ['Alice'], came: 22, hour: 3, spot: 'works', muted: true, cut: null,
    longest: { view: { kind: 'article', index: 0 }, seconds: 130 }, said: ['longest'],
  };
  const cut = { locale: 'ja', line: 'わたしの名前は、████' };
  const again = omote.recollectionsOf({ ...past, cut, came: 3 }, 3, { locale: 'ja', days: 2 });
  assert.ok(['cut', 'sameHour'].every(id => again.some(item => item.id === id)));
  // 言語を変えた人には引用せず、すぐ開き直した人には、同じ時刻だとは言わない。
  assert.ok(omote.recollectionsOf({ ...past, cut, came: 3 }, 3, { locale: 'zh' }).every(({ id }) => !['cut', 'sameHour'].includes(id)));
  assert.equal(omote.chooseRecollections({ ...past, cut }, 14, { locale: 'ja' })[0].id, 'cut');
  const all = omote.recollectionsOf(past, 14);
  // 来た時刻（22 時）と、帰った時刻（3 時）は、別々に覚えて、取り違えない。
  assert.deepEqual(all.filter(({ id }) => ['hour', 'late'].includes(id)), [{ id: 'hour', before: 22, now: 14 }, { id: 'late', hour: 3 }]);
  assert.equal(all.length, 10);
  all.push(...again);
  for (const locale of LOCALES) for (const item of all) {
    const line = omote.recall(locale, item, 'last');
    assert.ok(line.trim());
    assert.doesNotMatch(line, /undefined|sora|そら|ソラ|手がかり|线索|clue/i);
  }
  const chosen = omote.chooseRecollections(past, 14);
  assert.ok(chosen.length === 2 && chosen.every(({ id }) => id !== 'longest'));
  const lines = chosen.map(item => omote.recall('ja', item, 'last'));
  const talk = talkOf('ja', { visits: 2, recalled: lines });
  assert.ok(lines.every(line => talk.includes(line)));
  // この訪問の中のことは、表紙へ戻るたびに 1 つずつ、同じことは 1 回だけ。
  const now = { ...past, pokes: 20, touched: 3, muted: false };
  assert.deepEqual(omote.chooseAside(past, now, []), { id: 'poked', count: 8 });
  assert.equal(omote.chooseAside(past, now, ['poked']), null);
  const back = talkOf('ja', { returned: 1, seen: ['works'], fresh: 'works', aside: 'X' });
  // 次に見る所をすすめる最後の台詞の、前にはさむ。
  assert.ok(back.includes('X') && !back.endsWith('X'));
  assert.deepEqual(['SORA', 'ＳＯＲＡ', 'そら', '空', 'S O R A', 'a', 'Alice'].map(omote.worthRemembering), ['', '', '', '', '', '', 'Alice']);
  assert.deepEqual(omote.readMemory().calls, []);
});

test('話の途中で帰った人には、そこまでの台詞を短く引用し、引用できない台詞は使わない', () => {
  assert.equal(omote.quoteOf('わたしの名前は、████。'), 'わたしの名前は、████');
  assert.equal(omote.quoteOf('……你看。每次想说出来，都会被涂掉。'), '你看');
  assert.equal(omote.quoteOf('「X」は、ちゃんと書けるのにね。'), '');
  assert.equal(omote.quoteOf(''), '');
  for (const locale of LOCALES) for (const { say } of beatsOf(locale)) {
    const heard = omote.quoteOf(omote.readBroken(say).say);
    assert.ok(heard.length <= 40 && !/undefined|…$/.test(heard.replace(/……$/, '')), heard);
  }
});

test('名前の欄は、長い名前を打ち終えるまで待ってから判定する', () => {
  assert.equal(omote.judgeAfter('ALI', 'Alice'), null);
  assert.ok(omote.judgeAfter('ALIC', 'Alice') > omote.judgeAfter('ALICE', 'Alice'));
  assert.ok(omote.isOwnName('ALICE', 'Alice') && omote.isOwnName('ALIC', 'Alice'));
  assert.equal(omote.judgeAfter('RABBIT', 'Alice'), omote.judgeAfter('ALICE', ''));
});

test('本人か分からないまま読み込み直しても、先に確かめる', () => {
  for (const locale of LOCALES) {
    const visit = change => beatsOf(locale, { visits: 3, reloaded: 1, visitor: { name: 'Demo', from: '' }, ...change });
    assert.deepEqual(visit()[0].ask, ['me', 'notMe']);
    assert.ok(!visit({ sure: true })[0].ask && !visit({ visits: 1 })[0].ask);
  }
});

test('はじめからにした人には、やめたことに触れてから、初めて会ったふりをする', () => {
  for (const locale of LOCALES) {
    const talk = beatsOf(locale, { restarted: true }).map(({ say }) => say);
    const { restart } = omote.REGULARS[locale];
    assert.deepEqual(talk.slice(0, restart.length), restart);
    assert.deepEqual(talk.slice(restart.length), beatsOf(locale).map(({ say }) => say));
  }
});

test('うさぎと同じ名前を名乗った人には、「ちゃんと書ける」と言わない', () => {
  for (const locale of LOCALES) {
    const visitor = { name: omote.LOST_NAME, from: '' };
    const talk = talkOf(locale, { visitor });
    assert.ok(!talk.includes(omote.VISITOR_TALK[locale].written(omote.LOST_NAME)));
    for (const line of omote.VISITOR_TALK[locale].same.naming) assert.ok(talk.includes(line));
    assert.equal(omote.rememberedLine(locale, omote.LOST_NAME), omote.VISITOR_TALK[locale].same.remembered);
  }
});

test('はじめからにすると、1 回だけの異変が、また起きるようになる', () => {
  omote.freshStart();
  assert.ok(omote.claimOmen('nav', true));
  assert.ok(!omote.claimOmen('nav', true));
  omote.freshStart();
  assert.ok(omote.claimOmen('nav', true));
  omote.freshStart();
});

test('うさぎは、前に来てからの時間と、手元のことを言い当てる', () => {
  const hour = 3_600_000;
  const now = 1_000 * hour;
  omote.saveLastVisit(now - hour / 2);
  assert.deepEqual(omote.readAbsence(now), { unit: 'minutes', count: 30 });
  assert.equal(omote.readAbsence(now - 2 * hour), null);
  omote.saveLastVisit(now - 5 * hour);
  assert.deepEqual(omote.readAbsence(now), { unit: 'hours', count: 5 });
  omote.saveLastVisit(now - 50 * hour);
  const absence = omote.readAbsence(now);
  assert.deepEqual(absence, { unit: 'days', count: 2 });
  for (const locale of LOCALES) {
    assert.ok(talkOf(locale, { visits: 2, absence }).includes(omote.META_TALK[locale].days(2)));
    assert.ok(!talkOf(locale, { visits: 1, absence }).includes(omote.META_TALK[locale].days(2)));
    // 経った時間が長いほど、よそよそしくなる。
    const gaps = [['minutes', 0], ['minutes', 30], ['hours', 5], ['days', 3], ['days', 10], ['days', 60]];
    assert.equal(new Set(gaps.map(([unit, count]) => omote.META_TALK[locale][unit](count).replace(/\d+/g, ''))).size, gaps.length);
    const { sights, live, titles, console: lines } = omote.META_TALK[locale];
    const all = Object.values(sights).flatMap(line => (Array.isArray(line) ? line : line('7', 7)));
    assert.doesNotMatch([...all, ...Object.values(live).flat(), ...titles, ...lines].join(), /sora|そら|ソラ|四文字|四个字母|four letters|手がかり|线索|clue|undefined/i);
  }
  const chrome = 'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
  assert.deepEqual([chrome, `${chrome} Edg/140.0`, 'x Version/18 Safari/605', ''].map(omote.browserName), ['Chrome', 'Edge', 'Safari', '']);
});

test('章の前置きは、書き換わっても何の章か分かり、謎解きには触れない', () => {
  for (const [chapter, { intro, last }] of Object.entries(omote.CHAPTER_LEADS)) {
    assert.ok(last.length >= 2, chapter);
    for (const locale of LOCALES) {
      assert.ok(intro[locale], chapter);
      assert.equal(new Set(last.map(line => line[locale])).size, last.length, chapter);
    }
  }
  assert.doesNotMatch(JSON.stringify(omote.CHAPTER_LEADS), /sora|そら|ソラ|手がかり|线索|clue/i);
});

test('黒塗りになる言葉は、3 言語とも同じ台詞にあり、章の前置きにも 1 つずつある', () => {
  const inked = text => /█/.test(text);
  for (const { intro, last } of Object.values(omote.CHAPTER_LEADS)) {
    assert.equal(last.filter(line => inked(line.ja)).length, 1);
    for (const line of [intro, ...last]) assert.ok(LOCALES.every(locale => inked(line[locale]) === inked(line.ja)));
  }
  for (const group of [...Object.values(omote.WHISPERS).flat(), ...Object.values(omote.POKES).flat()]) {
    for (const locale of LOCALES) assert.deepEqual(group[locale].map(inked), group.ja.map(inked));
  }
});

test('変わった行動への返事は 3 言語でそろい、答えにも謎解きにも触れない', () => {
  for (const [habit, groups] of Object.entries(omote.HABITS)) {
    assert.ok(groups.length > 0, habit);
    for (const group of groups) for (const locale of LOCALES) {
      assert.equal(group[locale].length, group.ja.length, habit);
      for (const line of group[locale]) assert.ok(omote.callByName(line, '').trim(), habit);
    }
  }
  assert.doesNotMatch(JSON.stringify(omote.HABITS), /sora|そら|ソラ|四文字|四个字母|four letters|手がかり|线索|clue/i);
});

test('キー操作の見分け方と、続けて起きた回数の数え方', () => {
  const press = (key, change = {}) => omote.habitOfKey({ key, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...change });
  assert.equal(press('F12'), 'inspect');
  assert.equal(press('I', { ctrlKey: true, shiftKey: true }), 'inspect');
  assert.equal(press('f', { ctrlKey: true }), 'find');
  assert.equal(press('s', { metaKey: true }), 'save');
  for (const plain of [press('s'), press('c', { ctrlKey: true }), press('r', { ctrlKey: true }), press('S', { shiftKey: true })]) assert.equal(plain, null);
  const hit = omote.streak(3, 100);
  assert.deepEqual([0, 50, 90, 95, 300, 350, 420].map(at => hit(at)), [false, false, true, false, false, false, false]);
});

test('最後の問いを断ると、決まった回数だけ違う言葉で問い詰め、名乗っていない人の名前は呼ばない', () => {
  for (const locale of LOCALES) {
    const { real, know } = omote.PLEA[locale];
    for (const lines of [real, know]) {
      assert.equal(lines.length, omote.PLEA_LIMIT);
      assert.equal(new Set(lines).size, omote.PLEA_LIMIT);
    }
    for (const line of [...real, ...know]) {
      const quiet = omote.callByName(line, '');
      assert.ok(quiet.trim() && !quiet.includes('{name}') && !/^(さん|[。、,])/.test(quiet), quiet);
      assert.equal(omote.callByName(line, 'Ta$&naka').includes('Ta$&naka'), line.includes('{name}'));
    }
    assert.doesNotMatch(JSON.stringify(omote.PLEA[locale]), /sora|そら|ソラ/i);
  }
});

test('断るたびのボタンのいたずらは、必ず元の見た目に戻って終わり、動いている途中や、連打で隣を押した分は答えにしない', () => {
  assert.equal(omote.TRICKS.length, omote.PLEA_LIMIT);
  for (const moves of omote.TRICKS) {
    assert.ok(moves[0].locked && !moves[0].swap);
    // 待たせすぎない。
    assert.ok(moves.reduce((sum, { ms }) => sum + ms, omote.SETTLE_MS) <= 4000);
  }
  // 2 回目からは、断るたびに、必ず隣と入れ替わって終わる。
  for (const moves of omote.TRICKS.slice(1)) assert.equal(moves.filter(({ swap }) => swap).length % 2, 1);
  const quick = 5000 - omote.CALM_MS + 1;
  for (const refusal of [true, false]) {
    assert.equal(omote.isAnswer(refusal, 5000, 1000, 4000), true);
    assert.equal(omote.isAnswer(refusal, 3999, 1000, 4000), false);
    // まだ断っていない人の答えは、続けて早く押しても受け取る。
    assert.equal(omote.isAnswer(refusal, 5000, 4900, 0, true), true);
    assert.equal(omote.isAnswer(refusal, 5000, quick, 4000), refusal);
  }
});

test('表版は 3 言語で描画でき、名前（答え）をどこにも出さない', () => {
  const noop = () => {};
  const stages = { plain: {}, finished: { nightmare: { state: 'during', tries: 0 } }, settled: { nightmare: { state: 'over', tries: 0 } }, searching: { searching: true }, dark: { searching: true, lampOut: true } };
  for (const locale of LOCALES) {
    for (const [stage, state] of Object.entries(stages)) {
      const html = renderToStaticMarkup(createElement(omote.OmoteSite, {
        locale, onLocaleChange: noop,
        omote: { sealed: true, searching: false, nightmare: { state: 'before', tries: 0 }, lampOut: false, visits: 1, mark: '', seen: [], pass: noop, visitor: { name: '', from: '' }, ...state },
        scroll: {
          showBackToTop: false, isHeaderVisible: false, activeNavSection: '',
          scrollToSection: noop, handleLogoClick: noop, returnToTop: noop,
        },
      }));
      assert.ok(html.includes('</button>'));
      assert.doesNotMatch(html, /sora/i, `${locale} / ${stage}`);
      // 開いたばかりの間は、画面の膜も故障も出さない。
      assert.equal(html.includes('data-fresh="true"'), stage === 'plain' || stage === 'settled');
      assert.equal(html.includes('omote-abyss'), false);
      // うさぎの左目の S は、描いてはあるが、故障するまで見えない（O は 2 階層目で、下のテストが確かめる）。入力欄とほかの文字は、最後の問いに答えるまで出さない。
      // 悪夢の間だけは、うさぎごと別のものになっている。
      assert.equal(html.match(/omote-eye/g)?.length ?? 0, stage === 'finished' ? 0 : 1);
      assert.equal(html.includes('omote-crimson'), stage === 'finished');
      // 連絡先のあとの長い余白は、悪夢が済むまで。
      assert.equal(html.includes('h-[300svh]'), stage !== 'settled');
      if (!state.searching) assert.doesNotMatch(html, /<input/);
      // 明かりがある間は里版と同じ文言、割れて暗くなると、捜す側の文言になる。
      const dark = Boolean(state.lampOut);
      const { cards } = omote.PROFILE_WORDS[locale];
      assert.equal(html.includes(`>${cards.skills.title}<`), dark);
      assert.equal(html.includes(omote.OMOTE_COPY[locale].sealed), dark);
      // R は、はじめから、ごくたまに姿を変え、暗くなると何度も変わる。
      assert.equal(html.match(new RegExp(`data-rare="${!dark}"`, 'g'))?.length, omote.LISTED_ARTICLES);
      assert.equal(html.includes(`>${omote.PROFILE_COPY[locale].cards.skills.title}<`), !dark);
      // 鍵のかかった項目は、触れるまではふつうに読めて、割れたあとは塗られている。
      const { title, id } = omote.GAME_ANALYSES[omote.OPEN_ARTICLES];
      assert.equal(html.includes(`>${title[locale]}<`), !dark);
      assert.equal(html.includes(omote.SEALED_WORKS[0].work.title[locale]), !dark);
      assert.ok(html.includes(`data-shut="${id}"`));
      assert.equal(html.includes('data-stained'), dark);
      // 断りきった人の本文は溶ける。答え直すまで、最後の問いも選択肢も出さない。
      if (stage === 'finished') assert.ok(!html.includes(omote.OMOTE_COPY[locale].askReal));
      // 溶けるのは、ヘッダー・本文・フッターの 3 つ。
      assert.equal(html.match(/data-melts/g).length, 3);
    }
  }
});

test('画面の明滅は、電球の音が途切れた所で暗くなり、大きく変わるのは 1 秒に 1 回までで、割れる前だけ暗いまま終わる', () => {
  for (const flicker of [...Object.values(omote.FLICKERS), omote.LAST_FLICKER]) {
    const dims = omote.dimsOf(flicker.dips);
    assert.ok(dims.length > 0);
    dims.slice(1).forEach(({ from }, i) => assert.ok(from - dims[i].from > 1, flicker.sound));
    const stays = flicker === omote.LAST_FLICKER;
    const depth = 0.3;
    const { frames, ms } = omote.flickerFrames(flicker, depth, stays);
    assert.equal(frames.at(-1).opacity, stays ? depth : 0);
    assert.equal(frames.at(-1).offset, 1);
    const at = (seconds) => {
      const offset = Math.min(1, seconds * 1000 / ms);
      const next = Math.max(1, frames.findIndex(frame => frame.offset >= offset));
      const [a, b] = [frames[next - 1], frames[next]];
      return b.offset === a.offset ? b.opacity : a.opacity + (b.opacity - a.opacity) * (offset - a.offset) / (b.offset - a.offset);
    };
    // 途切れてから 0.15 秒もすれば暗くなっていて、途切れている間は明るくならない。
    for (const { from, to } of dims) for (let time = from + 0.17; time < to - 0.13; time += 0.02) {
      assert.ok(at(time) >= depth - omote.RIPPLE - 1e-6, `${flicker.sound} ${time}`);
    }
    let ripple = -Infinity;
    frames.forEach(({ offset, opacity }, i) => {
      const before = frames[i - 1] ?? { offset: 0, opacity: 0 };
      assert.ok(offset >= before.offset && offset <= 1, `${flicker.sound} ${i}`);
      const change = Math.abs(opacity - before.opacity);
      // 大きく変わるときは、必ず 0.2 秒より長くかける。かすかな揺れは、1 秒に 3 回まで。
      if (change > omote.RIPPLE + 1e-6) assert.ok((offset - before.offset) * ms > 200, `${flicker.sound} ${i}`);
      else if (opacity < before.opacity) {
        assert.ok(offset * ms - ripple > 330, `${flicker.sound} ${i}`);
        ripple = offset * ms;
      }
    });
  }
});

test('明かりは、ふだんはまれに、探し始めると増え、自己紹介の 2 階層目では割れるまで激しくなる', () => {
  const steps = [omote.rhythmOf(false), omote.rhythmOf(true), omote.rhythmOf(true, 0), omote.rhythmOf(true, 1)];
  steps.slice(1).forEach((step, i) => {
    assert.ok(step.rest[0] < steps[i].rest[0] && step.rest[1] < steps[i].rest[1]);
    assert.ok(step.depth >= steps[i].depth && step.level > steps[i].level);
  });
  assert.ok(omote.rhythmOf(false).rest[0] >= 60_000);
  // 明滅は薄暗くするだけで、真っ黒にはしない。
  for (const depth of [...steps.map(step => step.depth), omote.LAST_DEPTH]) assert.ok(depth <= 0.4);
});

test('漂う O は、自己紹介の 2 階層目にだけ置く（見えるのは、明かりが割れて暗くなってから）', () => {
  const page = view => renderToStaticMarkup(createElement(omote.OmoteSheet, { view, locale: 'zh', onClose() {} }));
  const intro = { kind: 'profile', topic: 'intro' };
  assert.ok(page(intro).match(/omote-drift-y/g).length > 5);
  assert.doesNotMatch(page({ kind: 'article', index: 0 }), /omote-drift/);
});

test('鍵のかかった項目で見える言葉は 3 言語そろい、名前（答え）の手がかりを出さない', () => {
  for (const locale of LOCALES) {
    const { under, lock, awake } = omote.HAUNT_WORDS[locale];
    assert.ok(under.length > 5 && lock.length === 4 && awake.length === 3);
    assert.doesNotMatch([...under, ...lock, ...awake].join(), /sora|そら|ソラ|名前|名字|name/i);
  }
});

test('鍵のかかった項目は、押すほど暗くなって目が増え、2 回目までは何も隠さない', () => {
  assert.deepEqual([omote.darknessOf(1), omote.darknessOf(2), omote.eyesOf(4)], [0, 0, 0]);
  for (let n = 3; n < omote.WAKES_AT; n++) {
    assert.ok(omote.darknessOf(n) > omote.darknessOf(n - 1));
    assert.ok(omote.eyesOf(n) >= omote.eyesOf(n - 1));
  }
  assert.deepEqual([omote.darknessOf(omote.WAKES_AT - 1), omote.eyesOf(omote.WAKES_AT - 1)], [1, 1]);
});

test('2 階層目は、応募に関わる内容を読めるまま出し、名前（答え）を出さない', () => {
  // 埋め込まれた画像のデータには、名前と同じ文字の並びがたまたま現れるので除く。
  const page = (view, locale) => renderToStaticMarkup(createElement(omote.OmoteSheet, { view, locale, onClose() {} })).replace(/data:image[^"&)]*/g, '');
  const articles = Array.from({ length: omote.OPEN_ARTICLES }, (_, index) => ({ kind: 'article', index }));
  assert.ok(omote.OPEN_WORKS.length >= 3 && omote.OPEN_WORKS.every(work => work.proposalPdf));
  for (const locale of LOCALES) {
    const views = [...['intro', 'qa', 'skills'].map(topic => ({ kind: 'profile', topic })),
      ...omote.OPEN_WORKS.map(({ id }) => ({ kind: 'work', id })), ...articles];
    for (const view of views) assert.doesNotMatch(page(view, locale), /sora/i, `${locale} / ${JSON.stringify(view)}`);
    for (const work of omote.OPEN_WORKS) assert.ok(page({ kind: 'work', id: work.id }, locale).includes('id="proposal-viewer"'), work.id);
    assert.ok(!page({ kind: 'profile', topic: 'skills' }, locale).includes('█'));
    for (const view of articles) assert.ok(!page(view, locale).includes('█'));
    // プレイ履歴のタブは残すが、鍵がかかっていて選べない。
    assert.equal(page({ kind: 'profile', topic: 'intro' }, locale).match(/data-shut/g)?.length, 1);
  }
});

test('2 階層目の「もうひとつの文章」は 3 言語そろい、読める文章で、名前（答え）を出さない', () => {
  assert.equal(omote.OTHER_ANSWERS.length, omote.PROFILE_QA.length);
  for (const { code } of omote.DESIGN_SKILLS) assert.ok(omote.OTHER_SKILLS[code], code);
  for (const work of omote.OPEN_WORKS) assert.equal(omote.OTHER_WORKS[work.id].mechanics.length, work.keyMechanics.zh.length, work.id);
  for (let i = 0; i < omote.OPEN_ARTICLES; i++) {
    const article = omote.listedArticle(i);
    const other = omote.OTHER_ARTICLES[article.id];
    for (const type of ['heading', 'paragraph', 'image']) {
      assert.ok(other[type].length >= article.blocks.filter(block => block.type === type).length, `${article.id} / ${type}`);
    }
  }
  const page = (view, locale) => renderToStaticMarkup(createElement(omote.OmoteSheet, { view, locale, onClose() {} }));
  for (const locale of LOCALES) {
    const works = omote.OPEN_WORKS.map(work => [{ kind: 'work', id: work.id }, omote.workOtherWords(work.id, locale), work.summary[locale]]);
    const articles = Array.from({ length: omote.OPEN_ARTICLES }, (_, index) => {
      const article = omote.listedArticle(index);
      return [{ kind: 'article', index }, omote.articleOtherWords(article, locale), article.title[locale]];
    });
    for (const [, words] of [...works, ...articles, [null, omote.profileOtherWords(locale)]]) {
      const lines = Object.values(words).filter(line => line !== undefined);
      assert.ok(lines.length > 5 && lines.every(line => line.trim()));
      assert.doesNotMatch(lines.join(), /sora|そら|ソラ|█/i);
    }
    // いつもの文章も、もうひとつの文章も、同じページに重ねて出しておく。
    const escaped = text => renderToStaticMarkup(createElement('i', null, text)).slice(3, -4);
    for (const [view, words, own] of [...works, ...articles]) {
      const html = page(view, locale);
      assert.ok(html.includes(escaped(own)) && html.includes(escaped(words.title)), `${locale} / ${JSON.stringify(view)}`);
      assert.ok(html.includes('data-side="own"'));
    }
    // 明かりがある間はふつうの自己紹介で、割れて暗くなると「尋ね人」になっている。
    const intro = createElement(omote.OmoteSheet, { view: { kind: 'profile', topic: 'intro' }, locale, onClose() {} });
    assert.ok(renderToStaticMarkup(intro).includes('data-side="own"'));
    assert.ok(renderToStaticMarkup(createElement(omote.LampContext, { value: 'out' }, intro)).includes('data-side="other"'));
  }
});

test('順番に取り出す仕組みは、ひととおり出るまで繰り返さず、同じものを続けない', () => {
  const next = omote.createBag([1, 2, 3, 4]);
  let last;
  for (let round = 0; round < 50; round++) {
    const item = next();
    assert.notEqual(item, last);
    last = item;
  }
  assert.equal(omote.createBag(['only'])(), 'only');
});

test('明かりがある間は、下へ行くほど暗くなり、おかしさが増すほど曲も崩れる。いちばん上では、どちらもふつうのまま', () => {
  const depths = [0, 0.25, 0.5, 0.75, 1];
  for (const gloom of ['plain', 'searching']) {
    const values = depths.map(depth => omote.gloomAt(gloom, depth));
    assert.ok(values.every((value, i) => value <= 1 && (!i || value > values[i - 1])));
  }
  // 暗い間の曲は、それだけで不気味なので、表紙ではほとんどいじらず、下へ行くほど少し崩す。
  assert.ok(omote.gloomAt('dark', 0) < 0.2 && omote.gloomAt('dark', 1) > 0.3);
  assert.ok(omote.dayLevels(omote.gloomAt('dark', 1)).cutoff > 800);
  assert.ok(omote.DARK_MUSIC_AFTER_MS > omote.BLACK_MS && omote.DARK_MUSIC_AFTER_MS < omote.BLACK_MS + omote.WAKE_MS);
  assert.equal(omote.gloomAt('plain', 0), 0);
  assert.ok(omote.gloomAt('searching', 0) > 0 && omote.gloomAt('plain', 1) < 1);
  const normal = omote.dayLevels(0);
  assert.deepEqual([normal.rate, normal.wow, normal.shadow], [1, 0, 0]);
  const levels = depths.map(omote.dayLevels);
  for (const key of ['volume', 'cutoff', 'rate']) assert.ok(levels.every((level, i) => !i || level[key] < levels[i - 1][key]), key);
  assert.ok(levels.at(-1).shadow > 0 && levels.at(-1).wow > 0 && levels.at(-1).rest < normal.rest);
  // 揺れと、止まりかける動きが重なっても、逆回転しない。
  assert.ok(levels.at(-1).rate * (1 - 0.72) - levels.at(-1).wow > 0);
});

test('音がおかしくなるのは、画面が暗くなるのよりずっとあと。ふだんはゲーム分析の章から、名前を探している間は作品の章から', () => {
  const before = { document: globalThis.document, window: globalThis.window };
  // 1 章がちょうど 1 画面（1000px）。表紙・自己紹介・作品・分析・連絡先・余白 3 画面・最後の問い。
  const tops = { about: 1000, works: 2000, analysis: 3000, contact: 4000 };
  let hidden = false;
  globalThis.window = { scrollY: 0, innerHeight: 1000 };
  globalThis.document = {
    documentElement: { scrollHeight: 9000 },
    getElementById: id => ({ getClientRects: () => (hidden ? [] : [{}]), getBoundingClientRect: () => ({ top: hidden ? 0 : tops[id] - globalThis.window.scrollY }) }),
  };
  const at = (gloom, scrollY) => {
    globalThis.window.scrollY = scrollY;
    return omote.strangeAt(gloom, omote.oddDepth(gloom));
  };
  try {
    for (const y of [0, tops.about, tops.works, tops.works + 400]) assert.equal(at('plain', y), 0);
    assert.ok(at('plain', tops.analysis) > 0 && at('plain', tops.analysis) < 0.1);
    assert.ok(at('plain', 8000) > 0.8 && at('plain', 6000) < at('plain', 8000));
    assert.equal(at('searching', tops.about), 0);
    assert.ok(at('searching', tops.works) > 0);
    // はじめの会話の間は、本文が隠れていて、ページは表紙の 1 画面だけ。
    hidden = true;
    globalThis.document.documentElement.scrollHeight = 1010;
    for (const gloom of ['plain', 'searching']) assert.equal(at(gloom, 0), 0);
  } finally {
    Object.assign(globalThis, before);
  }
});

test('息は、奥へ進むほど速く、はっきりし、次の息と重ならない', () => {
  assert.ok(existsSync(new URL(`../public/audio/omote/${omote.BREATHING}.mp3`, import.meta.url)));
  const breaths = [0, 0.25, 0.5, 0.75, 1].map(depth => omote.breathOf(depth));
  for (let i = 1; i < breaths.length; i++) {
    assert.ok(breaths[i].period < breaths[i - 1].period && breaths[i].level > breaths[i - 1].level);
  }
  assert.ok(breaths[0].period > 4 && breaths.at(-1).period < 1.5);
  for (const depth of [0, 0.3, 0.6, 1]) for (const wobble of [-1, 0, 1]) {
    const { from, length, period } = omote.breathOf(depth, wobble);
    assert.ok(from >= 0 && length > 0 && from + length < 14 && period > length);
  }
});

test('落ちてくるかけらは、カードや写真でも、まっすぐな辺を残さず、垂れるほど下へ伸びる', () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [width, height] of [[204, 420], [600, 300], [300, 24]]) {
    const outline = omote.createBlob(width, height, random);
    const points = (drop) => [...outline(drop).split('Z')[0].matchAll(/Q([\d.-]+) ([\d.-]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);
    const shape = points(24);
    assert.ok(shape.every(point => point.every(Number.isFinite)));
    const xs = shape.map(([x]) => x);
    assert.ok(Math.min(...xs) > 0 && Math.max(...xs) < width);
    // 左右の端は、縦の辺ではなく、1 点へすぼまっている。
    const edge = shape.filter(([x]) => x < Math.min(...xs) + 1).map(([, y]) => y);
    assert.ok(Math.max(...edge) - Math.min(...edge) < 2);
    assert.ok(Math.max(...points(115).map(([, y]) => y)) > Math.max(...shape.map(([, y]) => y)) + 30);
  }
});

test('割れたあとの曲は、置き場所から離れるほど小さく、こもって、通り過ぎると後ろへ回る', () => {
  const away = [0, 1, 2, 4, 6].map(omote.boxLevels);
  for (const key of ['volume', 'cutoff']) assert.ok(away.every((level, i) => !i || level[key] < away[i - 1][key]), key);
  assert.ok(away.every((level, i) => !i || level.room > away[i - 1].room));
  assert.ok(away[0].volume > away[3].volume * 1.8);
  const [before, beside, past] = [3, 0, -3].map(offset => omote.boxLevels(offset).angle);
  assert.ok(before > -45 && beside === -90 && past < -135 && past > -180);
});

test('表版の音ぜんたいは、はじめは元の半分ほどで、つまみで消すことも、大きくすることもできる', () => {
  assert.equal(omote.masterGain(0), 0);
  assert.ok(omote.masterGain(omote.DEFAULT_VOLUME) < 0.65 && omote.masterGain(1) > 1.5);
});

test('うさぎの名前の欄に自分の名前を入れた人には、呼び間違いとは別の返事をする', () => {
  assert.ok(omote.isOwnName('ｔａｎａ', 'Tanaka') && omote.isOwnName('田中', '田中') && omote.isOwnName(' tanaka', 'Tanaka'));
  assert.ok(!omote.isOwnName('ta', 'Tanaka') && !omote.isOwnName('abcd', '') && !omote.isOwnName('miku', 'Tanaka'));
  for (const locale of LOCALES) assert.ok(omote.RABBIT[locale].yours.includes('{name}'));
});

test('連絡先のあとの余白を下りるほど暗くなり、最後の箱が見える前に真っ暗になる', () => {
  assert.equal(omote.darknessAt(4), 0);
  const levels = [3.2, 2.6, 2, 1.4].map(omote.darknessAt);
  assert.ok(levels.every((level, i) => level > 0 && level < 1 && (!i || level > levels[i - 1])));
  assert.equal(omote.darknessAt(1), 1);
  assert.equal(omote.darknessAt(-2), 1);
  // 本文では息にほとんど気づかず、真っ暗へ向かう所だけ、電球が続けて調子を崩す。
  assert.ok(omote.breathAt(0, 0) === 0 && omote.breathAt(0.6, 0) < 0.08 && omote.breathAt(0.8, 0.5) > 0.2);
  assert.deepEqual([0, 0.5, 1].map(omote.isSinking), [false, true, false]);
  const { rest, depth } = omote.rhythmOf(false, undefined, true);
  assert.ok(rest[0] >= 1200 && rest[1] < 5000 && depth <= 0.4);
});

test('低い音は、下へ行くほど、ゆっくり大きくなる', () => {
  const outputs = [0, 0.25, 0.5, 0.75, 1].map(depth => omote.humLevels(depth).output);
  assert.ok(outputs.every((level, i) => !i || level > outputs[i - 1]));
  assert.ok(outputs[2] < outputs[4] / 2 && outputs[4] <= 0.2);
});

test('使ったあとに変わる言葉は、公開している記事と連絡先のボタンの、3 言語ぶんがそろう', () => {
  for (const locale of LOCALES) {
    const words = Array.from({ length: omote.OPEN_ARTICLES }, (_, i) => omote.OTHER_ARTICLES[omote.listedArticle(i).id].title[locale]);
    for (const text of [...words, ...Object.values(omote.USED_BUTTONS[locale])]) {
      assert.ok(text.trim());
      assert.doesNotMatch(text, /sora|そら|ソラ/i);
    }
  }
});

test('はじめは注意書きだけを出し、名前（答え）もうさぎも見せない', () => {
  for (const locale of LOCALES) {
    const { lines, enter } = omote.WARNING[locale];
    assert.equal(lines.length, omote.WARNING.ja.lines.length);
    const html = renderToStaticMarkup(createElement(omote.OmoteEntrance, { locale, omote: { reborn: 0 } }));
    assert.ok(html.includes(`>${enter}</button>`) && lines.every(line => html.includes(line)));
    assert.doesNotMatch(html, /omote-rabbit|sora|そら|ソラ/i);
    // ヘッダーは本文まで下りないと出ないので、ここで言語を選べないと、読めないまま進むことになる。
    for (const name of ['日本語', '中文', 'English']) assert.ok(html.includes(`>${name}</button>`));
    assert.equal(html.match(/aria-pressed="true"/g).length, 1);
  }
});

test('曲は、訪問者の時計に合わせて 4 つに分かれ、どの時刻にも 1 曲ずつある', () => {
  const parts = Array.from({ length: 24 }, (_, hour) => omote.dayPartAt(hour));
  assert.deepEqual([4, 5, 10, 11, 16, 17, 21, 22].map(hour => parts[hour]), ['night', 'morning', 'morning', 'day', 'day', 'evening', 'evening', 'night']);
  assert.deepEqual([...new Set(parts)].sort(), Object.keys(omote.DAY_TRACKS).sort());
  for (const { from, to } of [...Object.values(omote.DAY_TRACKS), omote.DARK_TRACK]) assert.ok(from >= 1 && to - from > 40);
});

test('窓の外の天気は、気象の番号から選ばれ、どの天気にも言葉がある', () => {
  const cases = [[0, 5, true, 'clear'], [1, 5, false, 'starry'], [3, 5, true, 'cloud'], [3, 40, true, 'wind'], [45, 0, true, 'fog'],
    [53, 7, false, 'rain'], [82, 50, true, 'rain'], [75, 0, true, 'snow'], [86, 0, true, 'snow'], [95, 0, false, 'thunder']];
  for (const [code, wind, day, sky] of cases) {
    assert.equal(omote.skyOf(code, wind, day), sky);
    for (const locale of LOCALES) assert.equal(omote.WEATHER_TALK[locale][sky].length, 2);
  }
  for (const locale of LOCALES) for (const kind of ['cold', 'hot']) assert.ok(omote.WEATHER_TALK[locale][kind](-3)[0].includes('-3'));
});

test('読みまちがいは、並びを動かさない別の言葉に替わり、ほかの単語の一部は替えない', () => {
  for (const locale of LOCALES) for (const [word, wrong] of omote.MISREADINGS[locale]) {
    assert.notEqual(word, wrong);
    assert.ok(Math.abs(word.length - wrong.length) <= (locale === 'en' ? 1 : 0), word);
    assert.ok(!/sora|そら|ソラ|空/i.test(wrong));
  }
  assert.equal(omote.misreadIn('这是我的作品。', omote.MISREADINGS.zh), '这是我的祭品。');
  assert.equal(omote.misreadIn('The gameplay designer.', omote.MISREADINGS.en), undefined);
  assert.equal(omote.misreadIn('A game for two.', omote.MISREADINGS.en), 'A grave for two.');
});

test('触れた項目の題名は、並びを変えずに塗られ、訪問者が押した調子は、聞き取れる速さで返ってくる', () => {
  for (const { work, masked } of omote.SEALED_WORKS) for (const locale of LOCALES) {
    const pieces = omote.splitByInk(work.title[locale], masked[locale]);
    assert.equal(pieces.map(piece => piece.text).join(''), work.title[locale]);
    assert.ok(pieces.some(piece => piece.inked) && !pieces[0].inked);
  }
  assert.deepEqual(omote.echoOf([1000, 1400, 1450, 9000]), [0, 400, 570, 1670]);
  assert.equal(omote.echoOf(Array.from({ length: 20 }, (_, i) => i * 200)).length, 6);
  // 積み重ねは増える一方で、いっぱいになったら止まる。
  omote.addDread(0.7);
  omote.addDread(0.7);
  assert.equal(omote.dreadNow(), 1);
  omote.clearDread();
  assert.equal(omote.dreadNow(), 0);
});

test('暗くなったあとの、鍵のかかった項目は、題名を最後まで見せず、中身も渡さない', () => {
  assert.ok(omote.SEALED_WORKS.length && omote.LISTED_ARTICLES > omote.OPEN_ARTICLES);
  for (const { work, head, blocks } of omote.SEALED_WORKS) assert.ok(blocks > 0 && head.length < work.title.en.length, work.id);
  for (let index = omote.OPEN_ARTICLES; index < omote.LISTED_ARTICLES; index += 1) {
    const article = omote.listedArticle(index);
    assert.equal(article.blocks.length, 0);
    for (const locale of LOCALES) assert.ok(article.title[locale].includes('█'));
  }
});

test('黒塗りは一部だけで、いつも同じ場所になる', () => {
  const text = '战斗上，离不开清晰的风险回报取舍与干脆扎实的操作反馈。';
  const masked = omote.redact(text, 0.5, 3);
  assert.equal(masked, omote.redact(text, 0.5, 3));
  assert.equal([...masked].length, [...text].length);
  assert.ok(masked.includes('█') && /[\u4e00-\u9fff]/.test(masked) && masked.includes('，'));
  assert.equal(omote.redact(text, 0), text);
});

test('CSS の動きの名前は、ファイルをまたいで重ならない（重なると、あとから読んだほうに黙って差し替わる）', async () => {
  const { readFile, readdir } = await import('node:fs/promises');
  const folder = new URL('../src/styles/', import.meta.url);
  const files = await Promise.all((await readdir(folder)).map(name => readFile(new URL(name, folder), 'utf8')));
  const names = files.flatMap(css => [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(match => match[1]));
  assert.deepEqual(names.filter((name, i) => names.indexOf(name) !== i), []);
});

test('鍵のかかった項目の性子は、ひととおり出るまで重ならず、次に来たときは、前に見たものを後に回す', () => {
  let seen = [];
  const deal = omote.createDeal(() => seen, next => { seen = next; });
  const first = omote.TEMPERS.map((_, i) => deal.deal(`item-${i}`));
  assert.equal(first[0], 'scribble');
  assert.equal(new Set(first).size, omote.TEMPERS.length);
  assert.equal(deal.deal('item-2'), first[2]);
  assert.deepEqual(seen, first);
  // 途中で帰った人には、まだ見ていないものから見せる。
  const partly = omote.orderOf(['scribble', 'ink']);
  assert.deepEqual(partly.slice(-2), ['scribble', 'ink']);
  assert.equal(new Set(partly).size, omote.TEMPERS.length);
  // 小さな項目には、鉛筆も裏返しも配らない。残した分は、ほかの項目へ回る。
  const small = omote.createDeal(() => [], () => {});
  assert.ok(['torn', 'ink'].includes(small.deal('tab', true)));
  const rest = Array.from({ length: omote.TEMPERS.length - 1 }, (_, i) => small.deal(`item-${i}`));
  assert.equal(new Set([small.of('tab'), ...rest]).size, omote.TEMPERS.length);
  small.forget();
  assert.equal(small.of('tab'), undefined);
});

test('最後まで行った性子には、どれも、うさぎの知らんぷりが 3 言語そろっている', () => {
  for (const id of omote.TEMPERS) {
    const denial = omote.DENIALS[id === 'ink' ? 'vanished' : id];
    for (const locale of LOCALES) assert.ok(denial[locale].length >= 2 && denial[locale].every(line => line.trim()), `${id} ${locale}`);
  }
});

test('裏に書かれた印は、押した数だけある。塗りつぶしは、箱の端から端まで届き、はみ出しすぎない', () => {
  for (const kanji of [true, false]) for (const count of [1, 5, 7, 40]) assert.equal(omote.tally(count, 30, kanji).length, count);
  const box = { x: 10, y: 20, width: 218, height: 502 };
  const line = omote.scrawl(box, 9, 130);
  const [xs, ys] = [line.map(([x]) => x), line.map(([, y]) => y)];
  assert.ok(Math.min(...xs) < box.x + 6 && Math.max(...xs) > box.x + box.width - 6);
  assert.ok(Math.min(...xs) > box.x - 12 && Math.max(...xs) < box.x + box.width + 12);
  assert.ok(Math.min(...ys) > box.y - 12 && Math.max(...ys) < box.y + box.height + 12);
  assert.ok(ys.filter(y => y < box.y + 6).length > 10 && ys.filter(y => y > box.y + box.height - 6).length > 10);
});

test('裂けた帯は、すき間も重なりもなく、項目の上から下までを分ける', () => {
  for (const count of [4, 7]) {
    const bands = omote.cuts(count);
    assert.equal(bands.length, count);
    assert.equal(bands[0][0], 0);
    assert.ok(Math.abs(bands.at(-1)[1] - 1) < 1e-9);
    bands.slice(1).forEach(([from], i) => assert.equal(from, bands[i][1]));
  }
});

test('中を見たあとの変わり方は、もの 1 つに 1 つで、ひととおり出るまで重ならない', () => {
  omote.freshStart();
  const ways = omote.TURN_WAYS.map((_, i) => omote.turnOf(`turned-${i}`));
  assert.equal(new Set(ways).size, omote.TURN_WAYS.length);
  assert.equal(omote.turnOf('turned-1'), ways[1]);
});

test('また来た人・読み込み直した人には、初めて会ったときの台詞を、もう一度言わない', () => {
  const asking = { name: { way: 'late', turn: 0 }, from: { way: 'late', turn: 0 } };
  for (const locale of LOCALES) {
    const { question, search } = omote.TALK[locale];
    const says = change => beatsOf(locale, { asking, ...change }).map(beat => beat.say);
    const purposes = [2, 3, 4].map(visits => beatsOf(locale, { asking, visits }).find(beat => beat.ask).say);
    assert.equal(new Set([question, ...purposes]).size, 4);
    for (const change of [{ visits: 2 }, { visits: 5 }, { visits: 1, reloaded: 1 }]) {
      const lines = says(change);
      assert.ok(!lines.includes(question) && !lines.includes(omote.askLine(locale, 'name', BOTH.name)) && !lines.includes(omote.askLine(locale, 'from', BOTH.from)));
    }
    // 名前を探している途中の読み込み直しと、前に違う名前で呼んでくれた人。
    for (const change of [{ resumed: true, reloaded: 1 }, { resumed: true, reloaded: 3 }, { called: true }, { called: true, visitor: { name: 'Tanaka', from: '' } }]) {
      const beats = beatsOf(locale, { stage: 'puzzle', ...change });
      const lines = beats.filter(beat => !beat.loops).map(beat => beat.say);
      assert.ok(lines.length >= 2 && lines.every(line => !search.includes(line) && !line.includes('{')));
      assert.deepEqual(beats.filter(beat => beat.loops), beatsOf(locale, { stage: 'puzzle' }).filter(beat => beat.loops));
    }
    assert.ok(says({ stage: 'puzzle', called: true, visitor: { name: 'Tanaka', from: '' } })[0].includes('Tanaka'));
  }
});

test('最後の問いに答えた人が表紙へ戻っても、まだ答えていないとは言わない', () => {
  for (const locale of LOCALES) {
    const seen = ['about', 'works', 'analysis', 'contact', 'ending', 'answered'];
    const said = [1, 2, 3, 4].map(stale => talkOf(locale, { returned: stale, stale, seen, fresh: stale === 1 ? 'answered' : '' }));
    assert.equal(new Set(said).size, 4);
    const { pending, didYouFinish } = omote.CHECKPOINT_TALK[locale];
    assert.ok(said.every(line => !pending.includes(line) && line !== didYouFinish));
    // 前に来たとき答えてくれた人には、もう一度だと言って尋ねる。
    const { askReal, askRealAgain } = omote.VISITOR_TALK[locale];
    assert.notEqual(askRealAgain('Tanaka'), askReal('Tanaka'));
    assert.ok(askRealAgain('Tanaka').startsWith('Tanaka') && !/undefined|^[,，、]/.test(askRealAgain('')));
  }
});
