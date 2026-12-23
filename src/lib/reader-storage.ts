const prefix = 'sora-reader-v1:';
const memory = new Map<string, string>();

// ストレージが制限された環境では、タブを閉じるまでメモリだけで動かす。
export function read(key: string, session = false) {
  const name = prefix + key;
  if (memory.has(name)) return memory.get(name)!;
  try {
    return (session ? sessionStorage : localStorage).getItem(name) ?? '';
  } catch { return ''; }
}

export function write(key: string, value: string, session = false) {
  const name = prefix + key;
  try {
    (session ? sessionStorage : localStorage).setItem(name, value);
    memory.delete(name);
    return true;
  } catch {
    memory.set(name, value);
    return false;
  }
}
