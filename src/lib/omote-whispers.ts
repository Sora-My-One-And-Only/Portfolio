import type { Locale } from '../content/interface-copy';
import { WHISPERS, type WhisperPlace } from '../content/omote/whispers';
import { read, write } from './reader-storage';

const HEARD = 'omote-whispers';

function readHeard(): Partial<Record<WhisperPlace, number[]>> {
  try {
    return JSON.parse(read(HEARD) || '{}');
  } catch {
    return {};
  }
}

/** まだ聞いていない組から 1 つ選ぶ。ぜんぶ聞いた人には、直前の組だけを避けて選び直す */
export function pickWhisper(place: WhisperPlace, name: string): Record<Locale, string[]> {
  const groups = WHISPERS[place];
  const open = groups.map((_, index) => index).filter(index => name || !JSON.stringify(groups[index]).includes('{name}'));
  const all = readHeard();
  let heard = all[place] ?? [];
  if (open.every(index => heard.includes(index))) heard = heard.slice(-1);
  const left = open.filter(index => !heard.includes(index));
  const chosen = left[Math.floor(Math.random() * left.length)] ?? open[0];
  write(HEARD, JSON.stringify({ ...all, [place]: [...heard, chosen] }));

  const lines = (locale: Locale) => groups[chosen][locale].map(line => line.replaceAll('{name}', name));
  return { ja: lines('ja'), zh: lines('zh'), en: lines('en') };
}
