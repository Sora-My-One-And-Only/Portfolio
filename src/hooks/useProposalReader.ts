import { useCallback, useEffect, useRef, useState } from 'react';
import type { ProposalDeck } from '../content/proposals';
import { soundFX } from '../lib/sound';
import { assetUrl } from '../lib/asset-url';
import { read, write } from '../lib/reader-storage';
import { visit } from '../lib/engagement';
import { watchView } from '../lib/in-view';

function useSlideVisit(projectId: string, safeIdx: number, total: number, zoomed: boolean) {
  const slideRef = useRef<HTMLDivElement>(null);
  // スライドが実際に画面に入ったときだけ閲覧と最終ページ到達を記録する。
  useEffect(() => {
    const slide = slideRef.current;
    if (!slide || !('IntersectionObserver' in window)) return;
    let visible = false;
    let timer: number;
    const observe = () => {
      clearTimeout(timer);
      if ((visible || zoomed) && !document.hidden) {
        timer = window.setTimeout(() => {
          visit(`deck:${projectId}`);
          if (safeIdx === total - 1) visit(`deck:${projectId}`, true);
        }, 700);
      }
    };
    const observer = watchView(entry => {
      visible = entry.intersectionRatio >= 0.4;
      observe();
    }, { threshold: 0.4 });
    observer.observe(slide);
    document.addEventListener('visibilitychange', observe);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', observe);
    };
  }, [projectId, safeIdx, total, zoomed]);
  return slideRef;
}

export function useProposalReader(
  projectId: string,
  deck: ProposalDeck,
  viewerRef: React.RefObject<HTMLElement | null>
) {
  const [pageIdx, setPageIdx] = useState(() => {
    const stored = Number(read('page:' + projectId));
    return Number.isInteger(stored) && stored >= 0 && stored < deck.pages.length ? stored : 0;
  });
  const [direction, setDirection] = useState<1 | -1>(1);
  const [zoomed, setZoomed] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const total = deck.pages.length;
  const safeIdx = Math.min(pageIdx, Math.max(0, total - 1));
  const current = deck.pages[safeIdx];

  const slideRef = useSlideVisit(projectId, safeIdx, total, zoomed);

  const goTo = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(total - 1, nextIndex));
      if (clamped === safeIdx) return;
      setDirection(clamped > safeIdx ? 1 : -1);
      setPageIdx(clamped);
      write('page:' + projectId, String(clamped));
      soundFX.playPageTurn('turn');
    },
    [projectId, safeIdx, total]
  );

  const goPrev = useCallback(() => goTo(safeIdx - 1), [goTo, safeIdx]);
  const goNext = useCallback(() => goTo(safeIdx + 1), [goTo, safeIdx]);

  // 前後のページを先読みしてページ送りを瞬時にする
  useEffect(() => {
    const preloadIndices = [safeIdx - 1, safeIdx + 1, safeIdx + 2].filter(
      (i) => i >= 0 && i < total
    );
    preloadIndices.forEach((i) => {
      const img = new Image();
      img.src = assetUrl(deck.pages[i].src);
    });
  }, [deck.pages, safeIdx, total]);

  // キーボード操作（拡大時はどこからでも ← / → / Esc が効く）
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape' && zoomed) {
        e.preventDefault();
        setZoomed(false);
        return;
      }
      if (!zoomed && !viewerRef.current?.contains(document.activeElement)) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (e.key === 'ArrowRight') goNext();
        else goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, zoomed, viewerRef]);

  // 拡大モーダル中は背景スクロールを止める
  useEffect(() => {
    if (!zoomed) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [zoomed]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const dx = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) < 42) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  return {
    slideRef, current, safeIdx, total, direction, zoomed, setZoomed,
    goTo, goPrev, goNext, handleTouchStart, handleTouchEnd,
  };
}
