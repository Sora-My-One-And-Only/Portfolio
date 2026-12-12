import { useState, useSyncExternalStore } from 'react';
import { Bookmark, Check, Clock3, Copy, Gamepad2, Heart, Lightbulb, Sparkles } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { itemLink, reactionKey, reactTo, read, write, type Item, type Reaction } from '../../lib/engagement';

const copy = {
  ja: {
    like: 'いいね', helpful: '参考になった', play: '遊んでみたい', curious: 'もっと知りたい',
    save: '保存', saved: '保存済み', share: 'リンクをコピー', copied: 'コピーしました',
    sent: '反映しました', local: 'このブラウザにのみ保存しました', temporary: 'このタブを開いている間のみ有効です',
    failed: '送信できませんでした。もう一度お試しください。', all: 'すべて', recent: '最近見た順',
    empty: '保存した項目はありません。', resume: '続きから読む', minutes: (n: number) => `約${n}分で読めます`,
  },
  zh: {
    like: '点赞', helpful: '有参考价值', play: '想玩', curious: '想了解更多',
    save: '收藏', saved: '已收藏', share: '复制链接', copied: '链接已复制',
    sent: '反馈已更新', local: '仅保存在此浏览器', temporary: '仅在当前页面有效',
    failed: '未能发送，请重试', all: '全部', recent: '最近浏览',
    empty: '还没有收藏。', resume: '继续阅读', minutes: (n: number) => `约 ${n} 分钟读完`,
  },
  en: {
    like: 'Like', helpful: 'Helpful', play: 'I’d play this', curious: 'Tell me more',
    save: 'Save', saved: 'Saved', share: 'Copy link', copied: 'Link copied',
    sent: 'Feedback updated', local: 'Saved in this browser only', temporary: 'Available until you reload',
    failed: 'Couldn’t send. Try again.', all: 'All', recent: 'Recently viewed',
    empty: 'Nothing saved yet.', resume: 'Continue reading', minutes: (n: number) => `${n} min read`,
  },
};

const button = 'inline-flex items-center justify-center gap-1.5 px-2.5 min-h-9 text-xs cursor-pointer border border-[var(--c-rule)] text-[var(--c-ink-2)] hover:border-[var(--c-accent)] aria-pressed:border-[var(--c-accent)] aria-pressed:text-[var(--c-accent)] aria-pressed:bg-[var(--c-inset)] transition-colors';
const icons = { like: Heart, helpful: Lightbulb, play: Gamepad2, curious: Sparkles };

function subscribe(refresh: () => void) {
  window.addEventListener('storage', refresh);
  window.addEventListener('reader-change', refresh);
  return () => {
    window.removeEventListener('storage', refresh);
    window.removeEventListener('reader-change', refresh);
  };
}

type Props = { item: Item; locale: Locale };

export function ReaderTools({ item, locale, mode = 'all' }: Props & { mode?: 'all' | 'links' | 'feedback' }) {
  const t = copy[locale];
  const [status, setStatus] = useState<'copied' | 'sent' | 'local' | 'temporary' | 'failed'>();
  const [manual, setManual] = useState('');
  const [busy, setBusy] = useState(false);
  const snapshot = () => [read('save:' + item) === '1' ? 'save' : '',
    ...(Object.keys(icons) as Reaction[]).filter(k => read(reactionKey(k, item)) === '1')].join(' ');
  const flags = useSyncExternalStore(subscribe, snapshot, snapshot);
  const saved = flags.includes('save');
  const shareable = item.startsWith('analysis:') || item.startsWith('work:');
  const reactions: Reaction[] = item.startsWith('analysis:') ? ['like', 'helpful', 'curious']
    : item.startsWith('photo:') ? ['like']
    : item.startsWith('idea:') ? ['like', 'play']
    : ['like', item === 'work:gs-particle-studio' || item === 'work:level-builder' ? 'helpful' : 'play', 'curious'];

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
      {mode !== 'links' && reactions.map(action => {
        const Icon = icons[action];
        const active = flags.includes(action);
        return (
          <button type="button" key={action} className={button} aria-pressed={active} disabled={busy}
            onClick={async () => {
              setBusy(true);
              setStatus(await reactTo(item, action, !active));
              setBusy(false);
              window.dispatchEvent(new Event('reader-change'));
            }}>
            <Icon size={15} fill={active && action === 'like' ? 'currentColor' : 'none'} />{t[action]}
          </button>
        );
      })}
      {mode !== 'feedback' && <>
        <button type="button" className={button} aria-pressed={saved} onClick={() => {
          const ok = write('save:' + item, saved ? '' : '1');
          setStatus(ok ? undefined : 'temporary');
          window.dispatchEvent(new Event('reader-change'));
        }}>
          <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />{saved ? t.saved : t.save}
        </button>
        {shareable && <button type="button" className={button} onClick={share}>
          {status === 'copied' ? <Check size={15} /> : <Copy size={15} />}{t.share}
        </button>}
      </>}
      {manual && <input aria-label={t.share} readOnly value={manual} className="border p-1 w-full text-xs"
        onFocus={e => e.target.select()} onClick={e => e.currentTarget.select()} />}
      <span role="status" className="empty:hidden text-xs text-[var(--c-ink-2)]">{status && t[status]}</span>
    </div>
  );
}

export function useShelf<T>(locale: Locale, list: T[], identify: (entry: T) => Item, recent = true) {
  const t = copy[locale];
  const [filter, setFilter] = useState<'all' | 'saved' | 'recent'>('all');
  const snapshot = () => list.map(entry => read('save:' + identify(entry)) === '1' ? '1' : '0').join('');
  const marks = useSyncExternalStore(subscribe, snapshot, snapshot);
  const date = (entry: T) => Number(read('recent:' + identify(entry)));
  const entries = filter === 'saved' ? list.filter((_, i) => marks[i] === '1')
    : filter === 'recent' ? list.filter(date).sort((a, b) => date(b) - date(a)) : list;
  const count = marks.split('1').length - 1;
  const controls = (
    <div className="mb-5">
      <div className="flex gap-2 flex-wrap">
        {(['all', 'saved', 'recent'] as const).map(key => (recent || key !== 'recent') &&
          <button type="button" className={button} key={key} aria-pressed={filter === key}
            disabled={key === 'recent' && !list.some(date)} onClick={() => setFilter(key)}>
            {key === 'saved' && <Bookmark size={14} />}{key === 'recent' && <Clock3 size={14} />}
            {t[key]}{key === 'saved' ? ' · ' + count : ''}
          </button>)}
      </div>
      {filter === 'saved' && !entries.length && <p className="mt-6 text-sm">{t.empty}</p>}
    </div>
  );
  return { controls, entries };
}

export const readerCopy = copy;
