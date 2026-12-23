export interface TypingStep {
  shown: string;
  /** 次の 1 文字を出すまでの時間（ミリ秒） */
  wait: number;
}

/** 1 文字ごとの打つ音（hooks/useTypingSound.ts）が、つながらずに 1 つずつ聞こえる速さ */
const TYPE_MS = 88;
/** 「……」や句点は、言いよどむように長めに置く */
const PAUSE_MS = 210;
/** 言いかけてから、消し始めるまで */
const REGRET_MS = 1100;
const DELETE_MS = 64;

const waitAfter = (letter: string) => (/[….。]/.test(letter) ? PAUSE_MS : TYPE_MS);

/**
 * 台詞を 1 文字ずつ出す手順。draft があれば、それを途中まで書き、同じ部分まで消してから本文を書き直す。
 */
export function typingSteps(say: string, draft = ''): TypingStep[] {
  const final = [...say];
  const before = [...draft];
  const steps: TypingStep[] = [{ shown: '', wait: TYPE_MS }];
  const type = (letters: string[], from: number) => {
    for (let n = from + 1; n <= letters.length; n++) {
      steps.push({ shown: letters.slice(0, n).join(''), wait: waitAfter(letters[n - 1]) });
    }
  };

  let common = 0;
  if (before.length) {
    while (common < before.length && before[common] === final[common]) common++;
    type(before, 0);
    steps[steps.length - 1].wait = REGRET_MS;
    for (let n = before.length - 1; n >= common; n--) {
      steps.push({ shown: before.slice(0, n).join(''), wait: DELETE_MS });
    }
  }
  type(final, common);
  return steps;
}
