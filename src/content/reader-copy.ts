export const readerCopy = {
  ja: {
    like: 'いいね', share: 'リンクをコピー', copied: 'コピーしました',
    sent: '届きました', local: 'このブラウザにだけ保存しました', temporary: 'このタブを開いている間のみ有効です',
    failed: '送信できませんでした。もう一度お試しください。', all: 'すべて', recent: '最近見た順',
    resume: '続きから読む', minutes: (n: number) => `約${n}分で読めます`,
  },
  zh: {
    like: '点赞', share: '复制链接', copied: '链接已复制',
    sent: '已经收到了', local: '只存在这个浏览器里', temporary: '刷新之后就没有了',
    failed: '没发出去，请再试一次', all: '全部', recent: '最近浏览',
    resume: '继续阅读', minutes: (n: number) => `约 ${n} 分钟读完`,
  },
  en: {
    like: 'Like', share: 'Copy link', copied: 'Link copied',
    sent: 'Got it', local: 'Saved in this browser only', temporary: 'Available until you reload',
    failed: 'Couldn’t send. Try again.', all: 'All', recent: 'Recently viewed',
    resume: 'Continue reading', minutes: (n: number) => `${n} min read`,
  },
};
