import { useState, type CSSProperties, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import type { InterestEntry } from '../../../content/interest-details';
import { assetUrl } from '../../../lib/asset-url';
import { ImageLightbox } from '../../common/ImageLightbox';
import { ReaderTools, useShelf } from '../../common/ReaderTools';

const PHOTO_FILTERS = {
  natural: 'contrast(1.02) saturate(1.015)',
  'open-shadows': 'brightness(1.04) contrast(0.98) saturate(1.01)',
  'soft-haze': 'contrast(1.06) saturate(1.025)',
  muted: 'contrast(1.025) saturate(0.94)',
};

function photoStyle({ imageTone, imageRotation }: InterestEntry): CSSProperties {
  return {
    filter: PHOTO_FILTERS[imageTone ?? 'natural'],
    // わずかに拡大して、水平補正で生じる画像の角を隠す。
    transform: imageRotation
      ? `scale(${1 + Math.abs(imageRotation) * 0.026}) rotate(${imageRotation}deg)`
      : undefined,
  };
}

/** 一覧に出す縮略図のパス（同じフォルダの thumbs/ に同じ名前。scripts/gen-thumbs.py が作る） */
function thumbPath(image: string): string {
  const slash = image.lastIndexOf('/');
  return `${image.slice(0, slash)}/thumbs/${image.slice(slash + 1)}`;
}

/**
 * 写真付きのカード（写真・登山・旅行）。一覧は縮略図だけを読み、クリックして拡大したときに原寸を読む。
 */
export const InterestEntryGrid: FC<{
  entries: InterestEntry[];
  locale: Locale;
  favoriteLabel: string;
  closeLabel: string;
}> = ({ entries, locale, favoriteLabel, closeLabel }) => {
  const [zoomed, setZoomed] = useState<InterestEntry | null>(null);
  const shelf = useShelf(locale, entries, e => `photo:${e.image}`, false);

  return (
    <>
      {shelf.controls}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {shelf.entries.map((entry, i) => (
          <article key={entry.image ?? i} className="card-3d-console overflow-hidden flex flex-col">
            {entry.image && (
              <button
                type="button"
                onClick={() => setZoomed(entry)}
                className="block aspect-[4/3] overflow-hidden cursor-zoom-in bg-[var(--c-bg)]"
              >
                <img
                  src={assetUrl(thumbPath(entry.image))}
                  alt={entry.title[locale]}
                  loading="lazy"
                  className="w-full h-full object-contain"
                  style={photoStyle(entry)}
                />
              </button>
            )}
            <div className="p-5 flex-1 flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-editorial text-lg font-semibold tracking-tight">{entry.title[locale]}</h3>
                {entry.date && (
                  <span className="shrink-0 text-[11px] font-mono tabular-nums text-[var(--c-ink-3)]">{entry.date}</span>
                )}
              </div>
              {entry.favorite && (
                <span className="text-[10px] font-mono tracking-wider text-[var(--c-accent)]">★ {favoriteLabel}</span>
              )}
              {entry.meta && <div className="text-xs text-[var(--c-ink-3)]">{entry.meta[locale]}</div>}
              {entry.note && <p className="text-sm text-[var(--c-ink-2)] leading-relaxed">{entry.note[locale]}</p>}
              {entry.image && <div className="mt-auto pt-3">
                <ReaderTools locale={locale} item={`photo:${entry.image}`} />
              </div>}
            </div>
          </article>
        ))}
      </div>

      {zoomed?.image && (
        <ImageLightbox
          src={assetUrl(zoomed.image)}
          placeholderSrc={assetUrl(thumbPath(zoomed.image))}
          caption={zoomed.title[locale]}
          closeLabel={closeLabel}
          imageStyle={photoStyle(zoomed)}
          onClose={() => setZoomed(null)}
        />
      )}
    </>
  );
};
