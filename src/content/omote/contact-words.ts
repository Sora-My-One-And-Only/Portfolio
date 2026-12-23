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
