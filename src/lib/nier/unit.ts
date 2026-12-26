/** この世界の「機体」：抜き差しできる芯片と、場面とのやりとり。どれも、ページを開いている間だけのもの */
export type Chip = 'lines' | 'shade' | 'colour' | 'motion' | 'os';
export const CHIPS: Chip[] = ['lines', 'shade', 'colour', 'motion', 'os'];
/** 途中で終わる、短い結末 */
export type Last = 'os' | 'fish';

type Cue = 'raise' | 'eat' | 'look';
const hears = new Set<(cue: Cue, id: string) => void>(), watches = new Set<() => void>();
/** 場面へ合図を送る */
export const cue = (name: Cue, id = '') => hears.forEach(hear => hear(name, id));
export const onCue = (hear: (cue: Cue, id: string) => void) => { hears.add(hear); return () => { hears.delete(hear); }; };

let state: { out: ReadonlySet<Chip>; last: Last | null } = { out: new Set(), last: null };
const change = (next: Partial<typeof state>) => {
  state = { ...state, ...next };
  // 線や影は、CSS だけで消せるように、抜いた芯片の名前を html に書いておく
  if (state.out.size) document.documentElement.dataset.out = [...state.out].join(' '); else delete document.documentElement.dataset.out;
  watches.forEach(watch => watch());
};

export const unit = {
  look: () => state,
  watch: (one: () => void) => { watches.add(one); return () => { watches.delete(one); }; },
  has: (chip: Chip) => !state.out.has(chip),
  /** 芯片を抜く・差しこむ。OS を抜くと、その場で終わる */
  toggle(chip: Chip) {
    const out = new Set(state.out);
    if (!out.delete(chip)) out.add(chip);
    change({ out, last: chip === 'os' && out.has('os') ? 'os' : state.last });
  },
  end: (last: Last) => change({ last }),
  /** 立ち上げ直す。抜いた芯片は、ぜんぶ戻る */
  reboot: () => change({ out: new Set(), last: null }),
};
