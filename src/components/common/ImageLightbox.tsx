import { useEffect, useState, type CSSProperties, type FC } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/**
 * 画像の拡大表示。背景のクリックか Esc で閉じる。
 * 祖先の transform の影響を受けないよう、body に Portal で描画する。
 * placeholderSrc（一覧の縮略図）を渡すと、原寸を読み終えるまではそれを見せておき、読み終えたら差し替える。
 */
export const ImageLightbox: FC<{
  src: string;
  caption: string;
  closeLabel: string;
  imageStyle?: CSSProperties;
  placeholderSrc?: string;
  onClose: () => void;
}> = ({ src, caption, closeLabel, imageStyle, placeholderSrc, onClose }) => {
  // 読み終えた原寸の URL。開いた画像と同じになったら原寸に差し替える
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  useEffect(() => {
    if (!placeholderSrc) return;
    const img = new Image();
    img.onload = () => setLoadedSrc(src);
    img.src = src;
    return () => {
      img.onload = null;
    };
  }, [src, placeholderSrc]);
  const shownSrc = !placeholderSrc || loadedSrc === src ? src : placeholderSrc;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (typeof document === 'undefined') return null;

  const hasRotation = Boolean(imageStyle?.transform);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4 sm:p-8"
    >
      <div onClick={(e) => e.stopPropagation()} className="max-w-5xl w-full space-y-3">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-white/90 border border-white/25 hover:border-white/60 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{closeLabel}</span>
          </button>
        </div>
        <div className={`overflow-hidden border border-white/15 bg-black ${hasRotation ? 'mx-auto w-fit max-w-full' : ''}`}>
          <img
            src={shownSrc}
            alt={caption}
            className={`max-h-[78vh] object-contain ${hasRotation ? 'block max-w-full' : 'w-full'}`}
            style={imageStyle}
          />
        </div>
        <p className="text-xs sm:text-sm text-white/80 text-center leading-relaxed">{caption}</p>
      </div>
    </div>,
    document.body
  );
};
