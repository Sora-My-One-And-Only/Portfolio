import { useState, useSyncExternalStore } from 'react';
import { Check, Clock3, Copy, Heart } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { itemLink, reactionKey, reactTo, type Item } from '../../lib/engagement';
import { read } from '../../lib/reader-storage';
import { readerCopy } from '../../content/reader-copy';

const button = 'inline-flex items-center justify-center gap-1.5 px-2.5 min-h-9 text-xs cursor-pointer border border-[var(--c-rule)] text-[var(--c-ink-2)] hover:border-[var(--c-accent)] aria-pressed:border-[var(--c-accent)] aria-pressed:text-[var(--c-accent)] aria-pressed:bg-[var(--c-inset)] transition-colors';

function subscribe(refresh: () => void) {
  window.addEventListener('storage', refresh);
  window.addEventListener('reader-change', refresh);
  return () => {
    window.removeEventListener('storage', refresh);
    window.removeEventListener('reader-change', refresh);
  };
}

type Props = { item: Item; locale: Locale };

export function ReaderTools({ item, locale, mode = 'all' }: Props & { mode?: 'all' | 'links' }) {
  const t = readerCopy[locale];
  const [status, setStatus] = useState<'copied' | 'sent' | 'local' | 'temporary' | 'failed'>();
  const [manual, setManual] = useState('');
  const [busy, setBusy] = useState(false);
  const snapshot = () => read(reactionKey('like', item)) === '1';
  const active = useSyncExternalStore(subscribe, snapshot, snapshot);
  const shareable = item.startsWith('analysis:') || item.startsWith('work:');

  async function share() {
    const link = itemLink(item, locale);
    try {
      await navigator.clipboard.writeText(link);
      setStatus('copied');
      setManual('');
    } catch {
      setStatus(undefined);
      setManual(link);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {mode !== 'links' && (
        <button type="button" className={button} aria-pressed={active} disabled={busy}
          onClick={async () => {
            setBusy(true);
            setStatus(await reactTo(item, 'like', !active));
            setBusy(false);
            window.dispatchEvent(new Event('reader-change'));
          }}>
          <Heart size={15} fill={active ? 'currentColor' : 'none'} />{t.like}
        </button>
      )}
      {shareable && <button type="button" className={button} onClick={share}>
        {status === 'copied' ? <Check size={15} /> : <Copy size={15} />}{t.share}
      </button>}
      {manual && <input aria-label={t.share} readOnly value={manual} className="border p-1 w-full text-xs"
        onFocus={e => e.target.select()} onClick={e => e.currentTarget.select()} />}
      <span role="status" className="empty:hidden text-xs text-[var(--c-ink-2)]">{status && t[status]}</span>
    </div>
  );
}

export function useShelf<T>(locale: Locale, list: T[], identify: (entry: T) => Item) {
  const t = readerCopy[locale];
  const [recent, setRecent] = useState(false);
  const date = (entry: T) => Number(read('recent:' + identify(entry)));
  const entries = recent ? list.filter(date).sort((a, b) => date(b) - date(a)) : list;
  const controls = (
    <div className="mb-5 flex flex-wrap gap-2">
      <button type="button" className={button} aria-pressed={!recent} onClick={() => setRecent(false)}>{t.all}</button>
      <button type="button" className={button} aria-pressed={recent} disabled={!list.some(date)}
        onClick={() => setRecent(true)}><Clock3 size={14} />{t.recent}</button>
    </div>
  );
  return { controls, entries };
}
