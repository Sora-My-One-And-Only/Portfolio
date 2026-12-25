import { useCallback, useEffect, useReducer, useRef, type FC } from 'react';
import { soundFX } from '../../../lib/sound';
import { send } from '../../../lib/stage/egg';
import { COLUMNS, PLATE_PX, ROWS, spotOf } from '../../../lib/stage/rescue/keyboard';

interface Line {
  text: string;
  /** 機械がひとりでに打った行。赤いリボンで打つ */
  red?: boolean;
  /** 章に着いたときの印。来るたびに打つので、残さない */
  passing?: boolean;
}

/** 打った紙は、この端末にだけ残す。次に来たときも、そのまま挟まっている */
const KEPT = 'sora-worlds-v1:rescue-note';
/** 紙に残る行の数 */
const LINES = 5;
/** 行を送ったあとと、この章に着いたあと、機械がひとりでに打ち始めるまで。それと、1 文字ごとの間（ミリ秒） */
const SAVES_MS = 1500, ARRIVES_MS = 2900, STRIKE_MS = 105;

function read(): Line[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEPT) ?? '[]');
    if (Array.isArray(kept)) return kept.filter((one): one is Line => typeof one?.text === 'string').map(({ text, red }) => ({ text: text.slice(0, COLUMNS), red: !!red })).slice(1 - LINES);
  } catch { /* こわれた記録は、白紙にする */ }
  return [];
}
const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

/**
 * 連絡先のタイプライター。章に着くと、ゲームの記録の部屋と同じように、だれも触っていないキーが、着いた時刻を打つ。
 * そのままキーボードを打つと、続きが紙に出る。動く形は lib/stage/rescue/typist.ts
 */
export const Typewriter: FC<{ arrived: boolean }> = ({ arrived }) => {
  const lines = useRef<Line[]>([...read(), { text: '' }]);
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const saving = useRef<number[]>([]);

  const show = () => {
    try { localStorage.setItem(KEPT, JSON.stringify(lines.current.filter(one => one.text.trim() && !one.passing))); } catch { /* 残せない環境でも、打てる */ }
    redraw();
  };
  const hush = () => { saving.current.forEach(window.clearTimeout); saving.current = []; };
  const feed = useCallback((passing?: boolean) => {
    lines.current = [...lines.current, { text: '' }].slice(-LINES);
    if (!passing) send('type', '\n0');
    soundFX.playEgg('return', { vary: 0, level: passing ? 0.5 : 1 });
    show();
  }, []);
  const strike = useCallback((mark: string, how: Omit<Line, 'text'> = {}) => {
    if (lines.current.at(-1)!.text.length >= COLUMNS) feed();
    const { text } = lines.current.at(-1)!;
    lines.current = [...lines.current.slice(0, -1), { text: text + mark, ...how }];
    // 着いたときの印では、身を乗り出さない（ひとりでにカメラを動かさない）
    send(how.passing ? 'ghost' : 'type', `${mark}${text.length + 1}`);
    soundFX.playEgg('key', { level: (mark === ' ' ? 0.55 : 0.8) * (how.passing ? 0.55 : 1), rate: mark === ' ' ? 0.82 : 1, vary: 0.07, pan: (text.length / COLUMNS - 0.5) * 0.4 });
    show();
  }, [feed]);
  /** 記録を残した印。だれも触っていないキーが、ひとりでに動く */
  const stamp = useCallback((after: number, how: Omit<Line, 'text'>) => {
    const words = `SAVED ${clock()}`;
    saving.current = [...words].map((one, i) => window.setTimeout(() => strike(one, how), after + i * STRIKE_MS + (one === ' ' ? 60 : 0)));
    saving.current.push(window.setTimeout(() => feed(how.passing), after + words.length * STRIKE_MS + 420));
  }, [feed, strike]);
  const press = useCallback((mark: string) => {
    hush();
    if (mark === '\b') {
      const { text } = lines.current.at(-1)!;
      if (!text) return;
      lines.current = [...lines.current.slice(0, -1), { text: text.slice(0, -1) }];
      send('type', `\b${text.length - 1}`);
      soundFX.playEgg('key', { level: 0.4, rate: 0.75 });
      show();
    } else if (mark === '\n') {
      if (!lines.current.at(-1)!.text.trim()) return;
      feed();
      stamp(SAVES_MS, { red: true });
    } else {
      // 印を打っている途中なら、行を替えてから
      if (lines.current.at(-1)!.red) feed();
      strike(mark);
    }
  }, [feed, strike, stamp]);
  useEffect(() => { if (arrived && lines.current.at(-1)!.text === '') stamp(ARRIVES_MS, { red: true, passing: true }); }, [arrived, stamp]);

  useEffect(() => {
    soundFX.prepareEggs(['key', 'return']);
    const onKey = (event: KeyboardEvent) => {
      const { key, code } = event;
      if (document.documentElement.dataset.room !== '4' || event.ctrlKey || event.metaKey || event.altKey) return;
      const on = document.activeElement;
      if (on?.matches('input, textarea, select, [role="option"], [role="listbox"], [contenteditable]')) return;
      const writing = !!lines.current.at(-1)!.text;
      // 日本語や中国語の入力中は、文字の代わりに Process が来るので、キーの場所から読む
      const mark = key === 'Enter' ? '\n' : key === 'Backspace' ? '\b' : /^[\x20-\x7e]$/.test(key) ? key : /^Key[A-Z]$/.test(code) && key === 'Process' ? code[3].toLowerCase() : '';
      if (!mark || (event.repeat && mark !== '\b')) return;
      // 書き始めるまで、空白はいつもどおりページを送る。ボタンを選んでいるときの Enter と空白は、ボタンのもの
      if (mark === ' ' && !writing) return;
      if (on instanceof HTMLElement && on.matches('a, button, summary')) {
        if (mark === ' ' || mark === '\n') return;
        // 文字を打ち始めたら、さっき押したボタンからは離れる（続きの空白で、もう一度押してしまわないように）
        on.blur();
      }
      event.preventDefault();
      press(mark);
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); hush(); };
  }, [press]);

  // 目の見えない人には、紙に出る文字だけの遊びなので、読み上げからは外す。ほんとうのキーボードで打てるので、Tab でも止まらない
  return (
    <div className="egg-seat" aria-hidden="true">
      <div className="rs-note" data-sheet="page">
        <div>{lines.current.map((one, i) => <p key={i} data-red={one.red || undefined}>{one.text}{i === lines.current.length - 1 && <i />}</p>)}</div>
      </div>
      <div className="rs-keys" data-sheet="keys" style={PLATE_PX}>
        {ROWS.flatMap((keys, row) => [...keys].map((mark, i) => <button key={mark} type="button" data-quiet tabIndex={-1} style={spotOf(row, i)} onClick={() => press(mark)} />))}
        <button type="button" data-quiet data-space tabIndex={-1} onClick={() => press(' ')} />
      </div>
    </div>
  );
};
