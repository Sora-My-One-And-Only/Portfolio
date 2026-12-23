import type { Locale } from '../interface-copy';

export const VIEWER_COPY: Record<
  Locale,
  {
    sectionTag: string;
    tocHeading: string;
    tocToggle: string;
    prev: string;
    next: string;
    zoom: string;
    closeZoom: string;
    openPdf: string;
    downloadPdf: string;
    keyHint: string;
  }
> = {
  ja: {
    sectionTag: '企画書',
    tocHeading: '目次',
    tocToggle: '目次',
    prev: '前のページ',
    next: '次のページ',
    zoom: '拡大表示',
    closeZoom: '閉じる',
    openPdf: 'PDFを開く',
    downloadPdf: 'ダウンロード',
    keyHint: '← → キーでもめくれます',
  },
  zh: {
    sectionTag: '企划书',
    tocHeading: '目录',
    tocToggle: '目录',
    prev: '上一页',
    next: '下一页',
    zoom: '放大查看',
    closeZoom: '关闭',
    openPdf: '打开原 PDF',
    downloadPdf: '下载 PDF',
    keyHint: '按 ← → 键也能翻页',
  },
  en: {
    sectionTag: 'PROPOSAL',
    tocHeading: 'CONTENTS',
    tocToggle: 'Index',
    prev: 'Previous',
    next: 'Next',
    zoom: 'Expand',
    closeZoom: 'Close',
    openPdf: 'Open PDF',
    downloadPdf: 'Download',
    keyHint: 'You can also turn pages with ← →',
  },
};
