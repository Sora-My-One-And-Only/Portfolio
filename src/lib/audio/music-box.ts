import { hallOf } from './hallway';
import { placeAround } from './space';

/**
 * 電球が割れたあとの曲が、鳴っている場所。写真の中の人がいた所（自己紹介の章と「尋ね人」の写真）に、オルゴールが 1 つ置いてあるように聞かせる。
 * 離れるほど小さく、こもって、廊下の響きばかりになる。まだ着いていなければ前のほうから、真横を通り、過ぎたら後ろから聞こえる。
 */

/** この画面数だけ離れると、近さがおよそ 1/3 になる */
const REACH = 1.4;
/** 前から真横へ回りきるまでの目安（画面数） */
const TURN = 0.9;

/** offset は、画面の真ん中から置き場所までの距離（画面の高さを 1 とする。下にあれば正） */
export function boxLevels(offset: number) {
  const near = Math.exp(-Math.abs(offset) / REACH);
  return {
    volume: 0.17 + 0.75 * near,
    cutoff: 650 * (5200 / 650) ** near,
    /** 廊下の響きの割合 */
    room: 0.4 - 0.28 * near,
    /** いつも左側。前（-25 度）から、真横（-90 度）、後ろ（-155 度）へ */
    angle: -90 + 65 * Math.tanh(offset / TURN),
  };
}

/** ページの中の置き場所までの距離。2 階層目の写真が見えていれば、そちらを優先する。どこにもなければ、遠くで鳴らす */
export function boxOffset() {
  const box = document.querySelector('.omote-photo') ?? document.getElementById('about');
  if (!box) return 4;
  const { top, bottom } = box.getBoundingClientRect();
  const middle = window.innerHeight / 2;
  // 章は縦に長いので、真ん中ではなく、いちばん近い所までを測る。
  const gap = top > middle ? top - middle : bottom < middle ? bottom - middle : 0;
  return gap / window.innerHeight;
}

/** 曲を通す口と、置き場所を動かすつまみ */
export function buildBox(ctx: BaseAudioContext, out: AudioNode) {
  // 1 か所から鳴っているように、左右を 1 つにまとめる。
  const input = ctx.createGain();
  input.channelCount = 1;
  input.channelCountMode = 'explicit';
  const start = boxLevels(4);
  const distance = ctx.createBiquadFilter();
  distance.type = 'lowpass';
  distance.frequency.value = start.cutoff;
  const level = ctx.createGain();
  level.gain.value = start.volume;
  const place = placeAround(ctx, out, start.angle);
  const room = ctx.createConvolver();
  room.buffer = hallOf(ctx);
  const around = ctx.createGain();
  around.gain.value = start.room;
  input.connect(distance).connect(level);
  level.connect(place.input);
  level.connect(room).connect(around).connect(out);
  return {
    input,
    /** seconds かけて、offset の所へ動かす */
    move(offset: number, seconds: number) {
      const next = boxLevels(offset);
      const to = (param: AudioParam, value: number) => param.setTargetAtTime(value, ctx.currentTime, seconds);
      to(distance.frequency, next.cutoff);
      to(level.gain, next.volume);
      to(around.gain, next.room);
      place.drift(next.angle, seconds);
    },
  };
}
