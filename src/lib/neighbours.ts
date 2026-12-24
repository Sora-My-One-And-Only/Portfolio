/** 前後のもの。両端では、片方がない（記事のように、順番に読むもの） */
export function beside<T>(list: T[], item: T | null): { prev: T | null; next: T | null } {
  const at = item === null ? -1 : list.indexOf(item);
  return at < 0 ? { prev: null, next: null } : { prev: list[at - 1] ?? null, next: list[at + 1] ?? null };
}

/** 前後のもの。最後の次は、最初へ戻る（作品のように、どこから見てもよいもの） */
export function around<T>(list: T[], item: T): { prev: T; next: T } {
  const at = list.indexOf(item);
  return { prev: list[(at - 1 + list.length) % list.length], next: list[(at + 1) % list.length] };
}
