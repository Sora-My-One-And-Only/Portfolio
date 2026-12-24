import type { Locale } from '../interface-copy';

/** 連絡先のボタンが、一度押されたあとに言う言葉。アイコンと押したときの動きは、いつものまま（アドレスには手を加えない） */
export const USED_BUTTONS: Record<Locale, { send: string; copy: string }> = {
  ja: { send: 'もう、届いてるよ', copy: 'わたしも、覚えた' },
  zh: { send: '它已经收到了', copy: '我也记下来了' },
  en: { send: 'It already knows', copy: 'I kept one, too' },
};

/** 暗くなったあと、「メールを送る」を何度も押す人に、うさぎが言う（lib/ghostwriter.ts） */
export const WRITING_OFFER: Record<Locale, string[]> = {
  ja: ['……わたしが、書いてあげる。'],
  zh: ['……我来帮你写吧。'],
  en: ['...Let me write it for you.'],
};

/** そう言ったのに、書く前に表紙まで逃げた人へ */
export const WRITING_FLED: Record<Locale, string[]> = {
  ja: ['……書いてあげるって、言ったのに。', '……[いいよ|手、もう動いてたのに]。また、あとでね。'],
  zh: ['……不是说了，我来帮你写吗。', '……[算了|手都已经动起来了]。下次再写吧。'],
  en: ['...I said I would write it for you.', '...[Never mind|My hand had already started moving]. Another time, then.'],
};
