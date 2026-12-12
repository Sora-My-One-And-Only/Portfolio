import { useState, useSyncExternalStore } from 'react';
import { Check, Clock3, Copy, Heart } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { itemLink, reactionKey, reactTo, read, type Item } from '../../lib/engagement';

const copy = {
  ja: {
    like: 'いいね', share: 'リンクをコピー', copied: 'コピーしました',
    sent: '反映しました', local: 'このブラウザにのみ保存しました', temporary: 'このタブを開いている間のみ有効です',
    failed: '送信できませんでした。もう一度お試しください。', all: 'すべて', recent: '最近見た順',
    resume: '続きから読む', minutes: (n: number) => `約${n}分で読めます`,
  },
  zh: {
    like: '点赞', share: '复制链接', copied: '链接已复制',
    sent: '反馈已更新', local: '仅保存在此浏览器', temporary: '仅在当前页面有效',
    failed: '未能发送，请重试', all: '全部', recent: '最近浏览',
    resume: '继续阅读', minutes: (n: number) => `约 ${n} 分钟读完`,
  },
  en: {
    like: 'Like', share: 'Copy link', copied: 'Link copied',
    sent: 'Feedback updated', local: 'Saved in this browser only', temporary: 'Available until you reload',
    failed: 'Couldn’t send. Try again.', all: 'All', recent: 'Recently viewed',
    resume: 'Continue reading', minutes: (n: number) => `${n} min read`,
  },
};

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
  const t = copy[locale];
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
  const t = copy[locale];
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

export const readerCopy = copy;
