import type { Habit } from '../content/omote/habits';

/**
 * 訪問者の行動の見分け方。どれも、見張りをやめる関数を返す。
 * 打った文字は、うさぎの名前かどうかを見分けるためだけに直近の数文字を持ち、保存も送信もしない。
 */
type Report = (habit: Habit) => void;
type Listeners = [EventTarget, string, (event: never) => void][];

function listen(listeners: Listeners) {
  const options = { passive: true, capture: true };
  listeners.forEach(([target, type, on]) => target.addEventListener(type, on as EventListener, options));
  return () => listeners.forEach(([target, type, on]) => target.removeEventListener(type, on as EventListener, options));
}

/** within ミリ秒のうちに times 回起きたら true。数え終わったら最初に戻す */
export function streak(times: number, within: number) {
  let hits: number[] = [];
  return (now = performance.now()) => {
    hits = [...hits.filter(at => now - at < within), now];
    if (hits.length < times) return false;
    hits = [];
    return true;
  };
}

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** キー操作を行動に読み替える。ふつうの文字は null */
export function habitOfKey({ key, ctrlKey, metaKey, shiftKey, altKey }: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>): Habit | null {
  if (key === 'F12') return 'inspect';
  if (!ctrlKey && !metaKey) return null;
  const letter = key.toLowerCase();
  if ((shiftKey || altKey) && /^[ijc]$/.test(letter)) return 'inspect';
  if (shiftKey || altKey) return null;
  return ({ u: 'inspect', f: 'find', s: 'save' } as const)[letter] ?? null;
}

export function watchKeys(report: Report, isName: (typed: string) => boolean) {
  let typed = '';
  const typing = streak(7, 5_000);
  return listen([
    [window, 'keydown', (event: KeyboardEvent) => {
      if (event.repeat) return;
      const habit = habitOfKey(event);
      if (habit) report(habit);
      else if ([...event.key].length === 1 && event.key.trim() && !event.ctrlKey && !event.metaKey && !event.altKey && !isEditable(event.target)) {
        typed = (typed + event.key).slice(-8);
        if (isName(typed)) {
          typed = '';
          report('named');
        } else if (typing()) report('typing');
      }
    }],
    // PrintScreen は、離したときにしか届かない。
    [window, 'keyup', (event: KeyboardEvent) => { if (event.key === 'PrintScreen') report('capture'); }],
  ]);
}

export function watchPointer(report: Report) {
  const knock = streak(3, 6_000);
  const trace = streak(3, 40_000);
  return listen([
    [document, 'copy', (event: ClipboardEvent) => { if (!isEditable(event.target)) report('copy'); }],
    // 文字を選んでいる人や、リンク・画像の上で開いた人は、写したいだけかもしれない。
    [document, 'contextmenu', ({ target }: MouseEvent) => {
      const useful = target instanceof Element && target.closest('a, button, img, input, textarea');
      if (!useful && !window.getSelection()?.toString().trim()) report('inspect');
    }],
    [document, 'pointerup', () => {
      // なぞった範囲は、指やボタンを離した直後に決まる。
      window.setTimeout(() => { if ((window.getSelection()?.toString().trim().length ?? 0) > 5 && trace()) report('select'); });
    }],
    [document, 'click', (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('[data-shut]') && knock()) report('locked');
      if (target?.closest('#contact :is(a[href^="mailto:"], button)')) report('write');
    }],
    // 画面の上の端から出ていったときだけ。そこにはタブや「閉じる」がある。
    [document, 'mouseout', (event: MouseEvent) => { if (!event.relatedTarget && event.clientY <= 0) report('leave'); }],
  ]);
}

export function watchScroll(report: Report) {
  const turn = streak(5, 9_000);
  let leftTop = 0;
  let turnedAt = window.scrollY;
  let latest = window.scrollY;
  let down = true;
  let byHand = -Infinity;
  const touch = () => { byHand = performance.now(); };

  return listen([
    [window, 'wheel', touch],
    [window, 'touchmove', touch],
    [window, 'scroll', (event: Event) => {
      // 2 階層目の中のスクロールは数えない。ヘッダーのリンクで飛んだときも、読み飛ばしたとは言えないので除く。
      if (event.target !== document) return;
      const now = performance.now();
      const y = window.scrollY;
      const screen = window.innerHeight;
      if (y < screen * 0.5) leftTop = now;
      else if (y + screen * 1.6 > document.documentElement.scrollHeight && leftTop) {
        if (now - leftTop < 9_000 && now - byHand < 900) report('rush');
        leftTop = 0;
      }
      if (y !== latest && (y > latest) !== down) {
        if (Math.abs(latest - turnedAt) > 260 && now - byHand < 900 && turn(now)) report('waver');
        turnedAt = latest;
        down = y > latest;
      }
      latest = y;
    }],
  ]);
}

export function watchWindow(report: Report) {
  const start = { width: window.innerWidth, ratio: window.devicePixelRatio };
  let timer = 0;
  const stop = listen([
    [window, 'afterprint', () => report('print')],
    [window, 'resize', () => {
      window.clearTimeout(timer);
      // 端をつかんで動かしている間は待つ。スマホを横にしただけのときは数えない。
      timer = window.setTimeout(() => {
        const { innerWidth: width, devicePixelRatio: ratio } = window;
        if (ratio > start.ratio * 1.2) report('zoom');
        else if (ratio === start.ratio && width < start.width * 0.72 && window.matchMedia('(pointer: fine)').matches) report('squeeze');
      }, 500);
    }],
  ]);
  return () => {
    window.clearTimeout(timer);
    stop();
  };
}
