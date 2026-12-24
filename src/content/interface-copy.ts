export type Locale = 'ja' | 'zh' | 'en';
export type LocalizedText = Record<Locale, string>;
/** 選べる言語と、その並び順 */
export const LOCALES: Locale[] = ['ja', 'zh', 'en'];
/** 言語の名前。その言葉がわかる人に伝わるよう、それぞれの言語で書く */
export const LOCALE_NAMES: Record<Locale, string> = { ja: '日本語', zh: '中文', en: 'English' };
