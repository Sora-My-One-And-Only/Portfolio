import type { Sky } from '../../lib/visitor-weather';
import type { Locale } from '../interface-copy';

/**
 * 訪問者の窓の外の天気（lib/visitor-weather.ts）に、うさぎが気づいて話す言葉。
 * どこにいるかまで知っているとは言わせない（場所はおおよそで、外れることもあるため）。
 */
export const WEATHER_TALK: Record<Locale, Record<Sky, string[]> & {
  cold: (degrees: number) => string[];
  hot: (degrees: number) => string[];
}> = {
  ja: {
    clear: ['今日、外は晴れてるね。', '……ここには窓がないから、あなたの後ろの明るさで、わかったの。'],
    starry: ['今夜は、雲がないね。', '……カーテン、[閉めておいてね|開けておいてね]。'],
    cloud: ['外、くもってるね。', '……だから、画面の光が、あなたの顔によく映ってる。'],
    fog: ['外、霧が出てるよ。', '……だれか立っていても、見えないね。'],
    rain: ['外、雨だね。', '……窓をたたいてるの、ぜんぶ、雨だと思う？'],
    snow: ['外、雪だね。', '……玄関の足あと、ちゃんと[ひとりぶん|ふたりぶん]だった？'],
    thunder: ['外、雷が鳴ってるね。', '……さっき光ったとき、あなたの後ろまで、よく見えたよ。'],
    wind: ['外、風が強いね。', '……ドアが鳴ってるのは、[風だよ|わたしだよ]。'],
    cold: degrees => [`外、${degrees} 度だって。`, '……中に入れ=>……中にいて、よかったね。'],
    hot: degrees => [`外、${degrees} 度だって。`, '……ここは、ずっと冷たいままだよ。'],
  },
  zh: {
    clear: ['今天，外面是晴天呢。', '……我这里没有窗户，是看你身后的光才知道的。'],
    starry: ['今晚，外面没有云。', '……窗帘，记得[拉上|别拉上]。'],
    cloud: ['外面是阴天呢。', '……所以屏幕的光，把你的脸照得很清楚。'],
    fog: ['外面起雾了。', '……就算有人站在那里，也看不见吧。'],
    rain: ['外面在下雨呢。', '……敲着窗户的，你觉得全都是雨吗？'],
    snow: ['外面在下雪呢。', '……门口的脚印，是[一个人的|两个人的]吧？'],
    thunder: ['外面在打雷呢。', '……刚才闪了一下，连你身后都看得很清楚。'],
    wind: ['外面风很大呢。', '……门在响，[是风吧|是我]。'],
    cold: degrees => [`外面只有 ${degrees} 度。`, '……让我进=>……还好，你在屋里。'],
    hot: degrees => [`外面有 ${degrees} 度呢。`, '……我这里，一直都是冷的。'],
  },
  en: {
    clear: ['It is sunny outside today.', '...I have no window in here. I could tell from the light behind you.'],
    starry: ['There are no clouds tonight.', '...Keep the curtains [closed|open].'],
    cloud: ['It is cloudy outside.', '...So the screen lights up your face very clearly.'],
    fog: ['There is fog outside.', '...If someone were standing there, you would not see them.'],
    rain: ['It is raining outside.', '...That tapping on the window. Do you think all of it is rain?'],
    snow: ['It is snowing outside.', '...The footprints at your door. Just [one person|two people], right?'],
    thunder: ['There is thunder outside.', '...When it flashed, I could see all the way behind you.'],
    wind: ['It is windy outside.', "...The door is rattling. [It's the wind|It's me]."],
    cold: degrees => [`It is only ${degrees}°C outside.`, '...Let me i=>...Good thing you are inside.'],
    hot: degrees => [`It is ${degrees}°C outside.`, '...It always stays cold in here.'],
  },
};
