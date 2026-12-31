import { useEffect, useRef, type FC, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import type { Locale } from '../../../content/interface-copy';
import { getProposalDeck, type ProposalDeck } from '../../../content/proposals';
import type { ProjectSpec } from '../../../content/works/types';
import { useProposalReader } from '../../../hooks/useProposalReader';
import { ProposalZoom } from '../../works/ProposalZoom';

const Reader: FC<{ project: ProjectSpec; deck: ProposalDeck; page?: number; locale: Locale; onClose: () => void }> = ({ project, deck, page, locale, onClose }) => {
  const host = useRef<HTMLElement>(null);
  const reader = useProposalReader(project.id, deck, host);
  const { goTo, setZoomed, zoomed } = reader;
  const opened = useRef(false);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (page) goTo(page - 1);
    setZoomed(true);
  // 開いた瞬間に 1 度だけ、頼まれたページへ
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (zoomed) { opened.current = true; return; }
    if (!opened.current) return;
    // 消えていく動きが済んでから片付ける
    const id = window.setTimeout(onClose, 260);
    return () => window.clearTimeout(id);
  }, [zoomed, onClose]);

  // 開いたら、キーボードの焦点も中へ移し、閉じたら、押した所へ返す
  useEffect(() => {
    if (!zoomed) return;
    const from = document.activeElement;
    layer.current?.querySelector('button')?.focus({ preventScroll: true });
    return () => { if (from instanceof HTMLElement) from.focus({ preventScroll: true }); };
  }, [zoomed]);

  // 開いている間は、うしろのページへ Tab が抜けないようにする
  const keepInside = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const buttons = [...e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled)')];
    const leaving = e.shiftKey ? buttons[0] : buttons.at(-1);
    if (document.activeElement !== leaving) return;
    e.preventDefault();
    (e.shiftKey ? buttons.at(-1) : buttons[0])?.focus({ preventScroll: true });
  };

  return (
    <div ref={layer} onKeyDown={keepInside}>
      <ProposalZoom reader={reader} title={project.proposalPdf?.title ?? project.title[locale]} locale={locale} />
    </div>
  );
};

/**
 * トップページのまま、企画書を画面いっぱいに開く。開くまでは、企画書の絵を 1 枚も読みこまない。
 * 章は、画面の外にある間は描かれない箱（content-visibility）に入っているので、その外の body に出す
 */
export const DeckLayer: FC<{ project: ProjectSpec; page?: number; locale: Locale; onClose: () => void }> = (props) => {
  const deck = getProposalDeck(props.project.id);
  return deck && createPortal(<Reader {...props} deck={deck} />, document.body);
};
