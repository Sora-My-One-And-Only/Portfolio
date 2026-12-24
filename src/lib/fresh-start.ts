/**
 * 「はじめから」を選んだときに、ページを開いている間だけ覚えていること（1 回だけの異変・話した台詞など）を、いっせいに忘れさせる。
 * 覚えている側のファイルが、忘れ方を届けておく。うさぎの記憶（lib/rabbit-memory.ts）と傷あと（lib/scars.ts）は、忘れない。
 */
const resets = new Set<() => void>();
export const onFreshStart = (reset: () => void) => { resets.add(reset); };
export const freshStart = () => resets.forEach(reset => reset());
