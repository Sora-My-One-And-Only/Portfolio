/**
 * 要素が画面に入ったか・出たかを見張る。
 * ページが忙しいと、「まだ見えない」と「見えた」の知らせが、まとめて届く。古いほうを読むと、見えているのに、いつまでも始まらないので、いちばん新しいものだけを渡す。
 */
export function watchView(react: (entry: IntersectionObserverEntry) => void, options?: IntersectionObserverInit) {
  return new IntersectionObserver(entries => react(entries[entries.length - 1]), options);
}
