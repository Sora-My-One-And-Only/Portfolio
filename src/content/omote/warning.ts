import type { Locale } from '../interface-copy';

/** 開いて最初に出る、注意書き。ここだけは、うさぎの言葉ではなく、ほんとうの注意として読めるようにする */
export const WARNING: Record<Locale, { title: string; lines: string[]; listen: string; stop: string; volume: string; enter: string }> = {
  ja: {
    title: '注意',
    lines: ['このサイトには、不安になる画面と音が含まれます。', '画面が暗くなったり、ちらついたりします。光に敏感な方は、ご注意ください。', '音を出してご覧ください。先に、ちょうどよい音量に合わせてください。'],
    listen: '試し聴き', stop: '止める', volume: '音量',
    enter: '入る',
  },
  zh: {
    title: '注意',
    lines: ['本网站含有让人不安的画面和声音。', '画面会变暗，也会闪动。对光敏感的人，请小心观看。', '建议打开声音。请先试听，把音量调到舒服的大小。'],
    listen: '试听', stop: '停止', volume: '音量',
    enter: '进入',
  },
  en: {
    title: 'Warning',
    lines: ['This site contains disturbing images and sounds.', 'The screen will darken and flicker. Please take care if you are sensitive to light.', 'Best viewed with sound on. Please set a comfortable volume first.'],
    listen: 'Test sound', stop: 'Stop', volume: 'Volume',
    enter: 'Enter',
  },
};
