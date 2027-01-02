import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';
import { buildSync } from 'esbuild';

const code = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    contents: "export * from './src/lib/sound'; export * from './src/content/music'; export { LINES } from './src/lib/audio/girl-voice'; export { DEFAULT_SFX_VOLUME, sfxGain } from './src/lib/audio/sfx-outlet';",
  },
  format: 'cjs', bundle: true, write: false,
  define: { 'import.meta.env.BASE_URL': '"./"' },
}).outputFiles[0].text;

// 再生イベントとフェードの時計だけを差し替え、外部に通信せず曲の切り替えを検証する。
function setup(saved = {}) {
  const window = new EventTarget();
  let clock = 0;
  let unlock;
  const timers = new Set();
  const tick = ms => {
    clock += ms;
    for (const cb of [...timers]) cb();
  };
  window.localStorage = {
    getItem: key => saved[key] ?? null,
    setItem: (key, value) => { saved[key] = value; },
  };
  window.setTimeout = cb => { unlock = cb; };
  window.setInterval = cb => { timers.add(cb); return cb; };
  window.clearInterval = cb => timers.delete(cb);

  class Audio extends EventTarget {
    paused = true;
    volume = 1;
    src = '';
    async play() {
      if (this.blocked) throw new Error('autoplay');
      this.paused = false;
      this.ended = false;
      this.dispatchEvent(new Event('playing'));
    }
    pause() {
      this.paused = true;
      this.dispatchEvent(new Event('pause'));
    }
  }
  const audio = new Audio();
  const mod = {};
  new Function('module', 'window', 'Audio', 'performance', code)(
    mod, window, function () { return audio; }, { now: () => clock },
  );
  return { ...mod.exports, audio, tick, unlock, window };
}

test('プレイリストの曲名・ファイル・音量補正がそろっている', () => {
  const { TRACKS } = setup();
  assert.equal(new Set(TRACKS.map(t => t.id)).size, TRACKS.length);
  for (const track of TRACKS) {
    assert.ok(statSync('public/audio/' + track.id + '.mp3').size > 0);
    assert.ok(track.gain > 0 && track.gain <= 1);
    for (const locale of ['ja', 'zh', 'en']) assert.ok(track.title[locale]);
  }
});

test('表版で鳴らす録音は、public/audio/omote/ にすべてあり、使っていないものは置かない', () => {
  const code = ['audio/ghost-girl', 'audio/oddities', 'audio/body-sounds', 'audio/breathing', 'audio/day-tracks', 'audio/nightmare-music', 'audio/finale-sounds', 'audio/pencil-sounds', 'lamp'].map(name => readFileSync(`src/lib/${name}.ts`, 'utf8')).join();
  const used = [...new Set(code.match(/(?<=')(?:daylight|morning|evening|night|dark|nightmare|breathing|(?:ghost-girl|girl-cry|floor-creak|bulb-break|glass-fall|heartbeat|calm-breath|lamp-flicker|finale-hand|finale-slap|finale-flip|finale-crack)-\d\d|(?:pencil-(?:soft|hard|stroke)|tear)-\d\d|card-flip|finale-(?:press|strain|break|rush|hole|debris|bang|arrive))(?=')/g))].sort();
  const voices = [...setup().LINES, 'thanks', 'found'].flatMap(line => ['en', 'ja', 'zh'].map(locale => `girl-voice-${line}-${locale}`));
  assert.deepEqual(readdirSync('public/audio/omote').sort(), [...used, ...voices].sort().map(name => `${name}.mp3`));
});

test('ミュート中は選曲しても読み込まず、再訪時に設定を復元する', () => {
  const saved = { kurogane_bgm_enabled: 'false', kurogane_sfx_enabled: 'false' };
  const { soundFX, unlock, audio, TRACKS } = setup(saved);
  unlock();
  soundFX.stepTrack(-1);
  soundFX.setVolume(0.42);
  soundFX.setRepeatOne(true);
  assert.equal(audio.src, '');
  const after = setup(saved);
  after.unlock();
  assert.equal(after.audio.src, '');
  assert.equal(after.soundFX.getSnapshot().sfxEnabled, false);
  after.soundFX.setBgmEnabled(true);
  after.tick(1000);
  const track = TRACKS.at(-1);
  assert.equal(after.audio.src, './audio/' + track.id + '.mp3');
  assert.equal(after.audio.volume, 0.42 ** 2 * track.gain);
  assert.equal(after.audio.loop, true);
});

test('効果音の音量は、曲と別に覚える。はじめの位置では、1 つずつの音に決めた大きさのまま鳴る', () => {
  const saved = {};
  const { soundFX, DEFAULT_SFX_VOLUME, sfxGain } = setup(saved);
  assert.equal(soundFX.getSnapshot().sfxVolume, DEFAULT_SFX_VOLUME);
  assert.equal(sfxGain(DEFAULT_SFX_VOLUME), 1);
  assert.equal(sfxGain(0), 0);
  // いっぱいまで上げても、いちばん大きい録音が割れない倍率に留める
  assert.ok(sfxGain(1) < 3);
  const { volume } = soundFX.getSnapshot();
  soundFX.setSfxVolume(0.35);
  soundFX.setSfxVolume(NaN);
  assert.equal(soundFX.getSnapshot().volume, volume);
  soundFX.setVolume(0.5);
  const after = setup(saved).soundFX.getSnapshot();
  assert.deepEqual([after.volume, after.sfxVolume], [0.5, 0.35]);
  soundFX.setSfxVolume(7);
  assert.equal(soundFX.getSnapshot().sfxVolume, 1);
});

test('音の出口へ直接つなぐのは、曲と、音量のつまみだけ。ほかの音は、つまみを通す', () => {
  const direct = readdirSync('src', { recursive: true }).map(file => file.replaceAll('\\', '/')).filter(file => /\.[jt]sx?$/.test(file) && /\.destination\b/.test(readFileSync(`src/${file}`, 'utf8')));
  assert.deepEqual(direct.sort(), ['knob', 'world-band', 'world-music'].map(name => `lib/audio/${name}.ts`));
});

test('宇宙では原版の曲を流さず、世界から戻っても選曲とリピートを覚えている', () => {
  const { soundFX, audio, unlock, tick, TRACKS } = setup();
  soundFX.setScene(true, null);
  soundFX.selectTrack(TRACKS[2].id);
  soundFX.setRepeatOne(true);
  soundFX.setScene(false, null);
  unlock();
  assert.equal(soundFX.getSnapshot().gate, true);
  assert.equal(audio.src, '');
  soundFX.setScene(false, 'sora');
  tick(1100);
  assert.equal(audio.src, './audio/' + TRACKS[2].id + '.mp3');
  assert.equal(audio.loop, true);
  soundFX.setScene(false, null);
  tick(120);
  assert.ok(audio.paused);
  soundFX.setScene(true, null);
  assert.equal(soundFX.getSnapshot().gate, false);
  assert.equal(soundFX.getSnapshot().track, TRACKS[2]);
});

test('途中で曲や音量を変えても古いフェードが再生を再開しない', () => {
  const { soundFX, audio, unlock, tick, TRACKS } = setup();
  unlock();
  tick(500);
  soundFX.stepTrack(1);
  tick(60);
  soundFX.stepTrack(1);
  tick(200);
  tick(1000);
  assert.equal(audio.src, './audio/' + TRACKS[2].id + '.mp3');
  soundFX.setVolume(0);
  tick(120);
  assert.ok(audio.paused);
  soundFX.setVolume(0.3);
  tick(240);
  soundFX.stepTrack(-1);
  soundFX.setBgmEnabled(false);
  tick(1000);
  assert.ok(audio.paused);
  assert.equal(audio.volume, 0);
  assert.equal(soundFX.getSnapshot().bgmPlaying, false);
});

test('自動再生の拒否後は操作で再試行し、最終曲の終了で先頭へ戻る', () => {
  const { soundFX, audio, unlock, window, tick, TRACKS } = setup({
    kurogane_bgm_track: 'missing', kurogane_bgm_volume: 'NaN',
  });
  audio.blocked = true;
  unlock();
  assert.ok(audio.paused);
  audio.blocked = false;
  window.dispatchEvent(new Event('click'));
  tick(1000);
  assert.ok(audio.volume > 0);
  assert.equal(soundFX.getSnapshot().track, TRACKS[0]);
  soundFX.stepTrack(-1);
  tick(200);
  tick(1000);
  audio.duration = 32;
  audio.currentTime = 31;
  audio.dispatchEvent(new Event('timeupdate'));
  tick(980);
  assert.equal(audio.volume, 0);
  audio.pause();
  audio.ended = true;
  audio.dispatchEvent(new Event('ended'));
  tick(1000);
  assert.equal(soundFX.getSnapshot().track, TRACKS[0]);
  assert.ok(audio.volume > 0);
});

test('Hi-Fi RUSH の曲は、絵と同じ拍の小節で、ちょうど繰り返す', () => {
  const [, bpm] = readFileSync('src/lib/hifi/tempo.ts', 'utf8').match(/BPM = (\d+)/);
  assert.match(readFileSync('scripts/cue_sounds/hifi.py', 'utf8'), new RegExp(`^BARS = \\(${bpm}, `, 'm'));
  // mp3 の頭の目印から、音の長さを出す。符号化のときに前後へ足された無音と、繰り返しの余り（0.25 秒ずつ）は除く
  const data = readFileSync('public/audio/worlds/hifi/bgm.mp3'), mark = data.subarray(0, 400).toString('latin1').search(/Info|Xing/), gaps = data.readUIntBE(mark + 141, 3);
  const bars = ((data.readUInt32BE(mark + 8) * 1152 - (gaps >> 12) - (gaps & 4095)) / 48000 - 0.5) * bpm / 240;
  assert.ok(bars > 24 && Math.abs(bars - Math.round(bars)) < 0.002, `${bars} 小節`);
});

test('順に替えて鳴らす音は、書いてある数だけ、ファイルがある', () => {
  const [, takes] = readFileSync('src/lib/audio/world-sounds.ts', 'utf8').match(/ TAKES[^=]*= (\{[^}]*\});/);
  const files = new Set(readdirSync('public/audio/worlds', { recursive: true }).map(file => file.replaceAll('\\', '/')));
  // 番号のない元の音（chapter）があるものだけを、その何通りか（chapter-2）と見なす。fire-1 のような、初めから番号の名前は別
  const found = [...files].filter(file => /-\d\.mp3$/.test(file) && files.has(file.replace(/-\d(?=\.mp3$)/, '')));
  const named = Object.entries(JSON.parse(takes.replaceAll("'", '"'))).flatMap(([name, many]) => Array.from({ length: many - 1 }, (_, at) => `${name}-${at + 2}.mp3`));
  assert.deepEqual(found.sort(), named.sort());
});

test('出入りの音の大きさの表は、ファイルのある音だけを、下げる方向にだけ直す', () => {
  const levels = JSON.parse(readFileSync('src/lib/audio/passage-levels.json', 'utf8'));
  const files = new Set(readdirSync('public/audio/worlds', { recursive: true }).map(file => file.replaceAll('\\', '/')));
  for (const [cue, worlds] of Object.entries(levels)) for (const [world, level] of Object.entries(worlds)) {
    assert.ok(files.has(`${world}/${cue}.mp3`), `${world}/${cue}`);
    assert.ok(level > 0.2 && level < 1, `${world}/${cue}: ${level}`);
  }
});
