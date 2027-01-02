import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { buildSync } from 'esbuild';
import { WORLD_IDS } from '../src/lib/worlds.ts';
import timing from '../src/lib/ident/timing.json' with { type: 'json' };

const code = buildSync({
  stdin: { resolveDir: process.cwd(), contents: "export { GateSounds } from './src/lib/audio/star-map'; export { WorldMusic } from './src/lib/audio/world-music'; export { turnSfx } from './src/lib/audio/sfx-outlet';" },
  format: 'cjs', bundle: true, write: false, define: { 'import.meta.env.BASE_URL': '"./"' },
}).outputFiles[0].text;
const complete = () => new Promise(resolve => setImmediate(resolve));

test('The gate loop keeps its position on the map, mutes even before fade-in and ignores a late download', async () => {
  // Coming back to the tab also looks, a moment later, whether the music is still on the picture's beat.
  const document = new EventTarget(), window = Object.assign(new EventTarget(), { setTimeout }), mod = {};
  const targets = [], filter = [], started = [], stopped = [], files = [];
  const connect = other => other;
  const ctx = {
    currentTime: 4,
    createBufferSource: () => ({
      connect,
      start(at, offset) { started.push({ at, offset, from: this.loopStart, to: this.loopEnd, loop: this.loop }); },
      stop(at) { stopped.push(at); },
    }),
    createGain: () => ({ context: ctx, connect, gain: {
      setTargetAtTime(value, at) { targets.push([value, at]); },
      cancelScheduledValues(now) { while (targets.at(-1)?.[1] >= now) targets.pop(); },
    } }),
    createBiquadFilter: () => ({ context: ctx, connect, Q: {}, frequency: { setTargetAtTime(x) { filter.push(x); } } }),
    decodeAudioData: async () => ({ duration: 70.5 }),
  };
  const fetch = async url => {
    files.push(url);
    return { ok: true, arrayBuffer: async () => new ArrayBuffer(0) };
  };
  new Function('module', 'window', 'document', 'fetch', code)(mod, window, document, fetch);
  const score = new mod.exports.WorldMusic(() => ctx, () => .5, () => {});
  score.setWorld('gate');
  await complete();
  assert.deepEqual(files, ['./audio/gate/bgm.mp3']);
  assert.deepEqual(started, [{ at: 4.1, offset: .25, from: .25, to: 70.25, loop: true }]);
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.deepEqual(targets, [[0, 4.1]]);
  ctx.currentTime = 18;
  document.hidden = false;
  document.dispatchEvent(new Event('visibilitychange'));
  score.setMap(true);
  score.setMap(false);
  assert.deepEqual(targets.slice(1).map(([v]) => v), [.18, .135, .18]);
  assert.deepEqual(filter, [1750, 16000]);
  assert.equal(started.length, 1);
  assert.equal(stopped.length, 0);
  score.setWorld(null);
  assert.equal(stopped.length, 1);
  score.setWorld('gate');
  score.setWorld(null);
  await complete();
  assert.equal(started.length, 1);
});

function room(reduce = false) {
  const document = new EventTarget();
  const calls = [], played = [];
  const param = () => ({ setTargetAtTime(x) { this.goal = x; }, setValueAtTime(x) { this.value = x; }, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} });
  const node = () => ({
    connect(other) { this.to = other; return other; },
    start(at, offset, duration) { if (this.buffer) played.push({ name: this.buffer.name, offset, duration, source: this }); },
    stop() { this.stopped = true; },
  });
  const ctx = {
    currentTime: 0, state: 'running', destination: {},
    createBufferSource: () => ({ ...node(), playbackRate: param() }),
    createStereoPanner: () => ({ ...node(), pan: param() }),
    createGain: () => ({ ...node(), gain: param(), context: ctx }),
    createOscillator: () => ({ ...node(), frequency: param() }),
    decodeAudioData: async name => ({ duration: name.includes('focus') ? 17.6 : timing.coverMs / 1000, name }),
  };
  const mod = {};
  const fetch = async url => {
    assert.ok(url.startsWith('./audio/gate/'));
    const name = url.slice('./audio/gate/'.length, -4);
    calls.push(name);
    return { ok: true, arrayBuffer: async () => name };
  };
  new Function('module', 'document', 'fetch', 'matchMedia', code)(mod, document, fetch, () => ({ matches: reduce }));
  const gate = new mod.exports.GateSounds(() => ctx);
  return { gate, ctx, document, calls, played, turnSfx: mod.exports.turnSfx };
}

test('Both gate reels cover every destination, including separate sounds for matching artwork', () => {
  const dir = 'public/audio/gate/';
  const files = ['sora', 'return', 'arcane', 'open', 'set', 'close', 'turn', 'bgm'];
  for (const version of ['drawn', 'flat']) {
    const different = version === 'drawn' ? WORLD_IDS.filter(id => id !== 'arcane') : [...WORLD_IDS, 'sora', 'return'];
    const expected = [...different, 'focus'].map(k => k + '.mp3').sort();
    assert.deepEqual(readdirSync(dir + version).sort(), expected);
    files.push(...[...different, 'focus'].map(k => version + '/' + k));
  }
  const contents = files.map(name => readFileSync(dir + name + '.mp3'));
  assert.ok(contents.every(b => b.length > 3000));
  assert.equal(new Set(contents.map(b => b.toString('base64'))).size, files.length);
  // The renderer exports stereo MPEG-1 Layer III with a full Xing header.
  // Subtract encoder delay and end padding, as Web Audio does on playback.
  for (const [i, name] of files.entries()) {
    if (['open', 'set', 'close', 'turn', 'bgm'].includes(name)) continue;
    // The reels of the star map are MPEG-2 at 24 kHz: 576 samples in a frame, a shorter side block.
    const reel = name.endsWith('/focus'), clip = contents[i], xing = clip.indexOf('Xing'), head = xing - (reel ? 21 : 36);
    assert.ok(head >= 0, name);
    assert.equal(clip.readUInt32BE(xing + 4), 15, name);
    const rate = (reel ? [22050, 24000, 16000] : [44100, 48000, 32000])[(clip[head + 2] >> 2) & 3];
    const frames = clip.readUInt32BE(xing + 8);
    const trim = clip.readUIntBE(xing + 120 + 21, 3);
    const samples = frames * (reel ? 576 : 1152) - (trim >> 12) - (trim & 4095);
    // One slot of 0.4 s for every destination. A new mark without a new reel would shift all the sounds behind it.
    assert.equal(samples, reel ? rate * 2 / 5 * (WORLD_IDS.length + 1) : rate * timing.coverMs / 1000, name);
  }
});

test('A late decode joins at the displayed position, including after a hold. No backlog after mute or tab switch', async () => {
  const { gate, ctx, calls, played, document } = room();
  gate.prepare(true);
  gate.frame('sora', 'doctor', 0);
  assert.deepEqual(calls, []);
  gate.enable(true);
  assert.deepEqual(calls, ['flat/sora', 'open', 'flat/focus']);
  gate.frame('sora', 'doctor', 0);
  await complete();
  assert.deepEqual(calls, ['flat/sora', 'open', 'flat/focus', 'flat/doctor']);
  assert.equal(played.length, 0);
  gate.frame('sora', 'doctor', .28);
  assert.equal(played[0].name, 'flat/sora');
  assert.equal(played[0].offset, .28);
  ctx.currentTime = .35;
  gate.frame('sora', 'doctor', .5);
  assert.equal(played.length, 1);
  const rate = played[0].source.playbackRate.value;
  assert.ok(rate >= .978 && rate < 1);
  ctx.currentTime += .8;
  gate.frame('sora', 'doctor', .57);
  assert.equal(played[0].source.playbackRate.value, 0);
  ctx.currentTime += .65;
  gate.frame('sora', 'doctor', 1.18);
  assert.equal(played[0].source.playbackRate.value, 0);
  // The audio is at .28 + .35 + .8 * rate. Resume at that pose.
  ctx.currentTime += .23;
  gate.frame('sora', 'doctor', .63 + .8 * rate);
  assert.ok(played[0].source.playbackRate.value > 0);
  assert.equal(played.length, 1);
  gate.stopMark();
  assert.ok(played[0].source.stopped);
  gate.frame('doctor', 'arcane', 1.52);
  assert.equal(played[1].name, 'flat/doctor');
  assert.equal(played[1].offset, 1.52);
  assert.equal(played[1].duration, timing.coverMs / 1000 - 1.52);
  ctx.currentTime += 1.6;
  gate.frame('doctor', 'arcane', 3.12);
  assert.equal(played.length, 2);
  assert.ok(!played[1].source.stopped);
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.ok(played[1].source.stopped);
  gate.frame('arcane', 'hifi', 0);
  document.hidden = false;
  gate.enable(false);
  await complete();
  gate.frame('arcane', 'hifi', .32);
  assert.equal(played.length, 2);
});

test('The map follows camera time and interrupts a cancelled journey. Every sphere uses its own slot', async () => {
  const { gate, ctx, played, calls } = room();
  gate.enable(true);
  gate.prepare(false);
  gate.map('open');
  await complete();
  gate.travel('open', .29);
  assert.equal(played[0].name, 'open');
  assert.equal(played[0].offset, .29);
  ctx.createOscillator = () => assert.fail('Focus must only play the dedicated recording');
  for (const place of [...WORLD_IDS, 'sora'].sort()) {
    ctx.currentTime += .11;
    gate.focus(place, 0);
    gate.focus(place, .5);
  }
  const focused = played.filter(p => p.name === 'drawn/focus');
  assert.equal(focused.length, WORLD_IDS.length+1);
  assert.ok(focused.every(({ offset, duration }, i) => offset === i*.4 && duration < .4));
  assert.equal(calls.filter(k => k.endsWith('/focus')).length, 1);
  gate.map('close');
  assert.ok(played[0].source.stopped);
  assert.ok(focused.at(-1).source.stopped);
  gate.travel('close', .7);
  assert.equal(played.at(-1).name, 'close');
  gate.enable(false);
  assert.ok(played.at(-1).source.stopped);
});

test('Reduced motion still plays the four map sounds and drops a cancelled decode', async () => {
  const { gate, ctx, played } = room(true);
  gate.enable(true);
  gate.prepare(true);
  gate.map('open');
  gate.map('close');
  await complete();
  assert.deepEqual(played.map(x => x.name), ['close']);
  gate.map('open');
  gate.map('turn', 1);
  gate.map('set');
  assert.deepEqual(played.map(x => x.name), ['close', 'open', 'turn', 'set']);
  assert.ok(played.slice(0, 3).every(x => x.source.stopped));
  ctx.currentTime = 4;
  gate.focus('sora', 0);
  assert.equal(played.at(-1).name, 'flat/focus');
});

test('Hovering primes the downbeat without playing it or retaining every visited logo', async () => {
  const { gate, calls, played, ctx } = room();
  gate.enable(true);
  gate.prepare(false);
  gate.map('open');
  await complete();
  gate.focus('splat', 0);
  ctx.currentTime += .3;
  gate.focus('hifi', .1);
  await complete();
  assert.ok(played.every(item => item.name === 'drawn/focus'));
  gate.map('set');
  gate.prepareMark('hifi');
  gate.frame('hifi', 'hifi', 0);
  assert.equal(played.at(-1).name, 'drawn/hifi');
  assert.equal(played.at(-1).offset, 0);
  assert.equal(calls.filter(k => k === 'drawn/hifi').length, 1);
  gate.prepareMark('splat');
  assert.equal(calls.filter(k => k === 'drawn/splat').length, 2);
});

test('Every sound of the gate goes through the one knob of the effects', async () => {
  const { gate, ctx, played, turnSfx } = room();
  gate.enable(true);
  gate.prepare(false);
  gate.map('open');
  await complete();
  gate.frame('sora', 'hifi', 0);
  gate.focus('hifi', .5);
  gate.travel('open', 0);
  gate.map('turn', 1);
  assert.deepEqual(played.map(p => p.name), ['sora', 'drawn/focus', 'open', 'turn']);
  const knobs = new Set(played.map(({ source }) => {
    let node = source;
    while (node.to !== ctx.destination) node = node.to;
    return node;
  }));
  assert.equal(knobs.size, 1);
  const [{ gain }] = knobs;
  assert.equal(gain.value, 1);
  turnSfx(0);
  assert.equal(gain.goal, 0);
  turnSfx(.6);
  assert.equal(gain.goal, 1);
});

test('Trying out the volume keeps the next logos, and waits for a reel that was let go', async () => {
  const { gate, ctx, calls, played } = room();
  gate.prepare(true);
  gate.enable(true);
  await complete();
  gate.frame('hifi', 'kirby', 0);
  await complete();
  gate.sample();
  assert.equal(played.at(-1).name, 'flat/focus');
  assert.equal(played.at(-1).offset, [...WORLD_IDS, 'sora'].sort().indexOf('sora')*.4);
  ctx.currentTime += .1;
  gate.frame('hifi', 'kirby', .1);
  assert.equal(calls.filter(k => k === 'flat/hifi' || k === 'flat/kirby').length, 2);
  // Switched off and on again: the reel has to be read once more
  gate.enable(false);
  gate.enable(true);
  const before = played.length;
  gate.sample();
  assert.equal(played.length, before);
  await complete();
  assert.deepEqual(played.slice(before).map(p => p.name), ['flat/focus']);
  gate.enable(false);
  gate.enable(true);
  gate.sample();
  ctx.currentTime += 1.5;
  await complete();
  assert.equal(played.length, before + 1);
});

test('A return from the map can play the opening pluck on the very first frame', async () => {
  const { gate, ctx, calls, played } = room();
  gate.prepare(true);
  gate.enable(true);
  gate.map('open');
  await complete();
  gate.frame('hifi', 'kirby', .2);
  gate.enable(false);
  ctx.currentTime += 4;
  gate.enable(true);
  gate.frame('sora', 'portal', 0);
  assert.equal(played.at(-1).name, 'flat/sora');
  assert.equal(played.at(-1).offset, 0);
  assert.equal(calls.filter(k => k === 'flat/sora').length, 1);
});
