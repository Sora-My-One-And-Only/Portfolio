import { useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import type { InterestEntry } from '../../../content/interest-details';
import { assetUrl } from '../../../lib/asset-url';
import { ImageLightbox } from '../../common/ImageLightbox';

/**
 * 写真付きのカード（写真・登山・旅行）。写真をクリックすると拡大する。
 */
export const InterestEntryGrid: FC<{
  entries: InterestEntry[];
  locale: Locale;
  favoriteLabel: string;
  closeLabel: string;
}> = ({ entries, locale, favoriteLabel, closeLabel }) => {
  const [zoomed, setZoomed] = useState<InterestEntry | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {entries.map((entry, i) => (
          <article key={i} className="card-3d-console overflow-hidden flex flex-col">
            {entry.image && (
              <button
                type="button"
                onClick={() => setZoomed(entry)}
                className="block aspect-[4/3] overflow-hidden cursor-zoom-in"
              >
                <img
                  src={assetUrl(entry.image)}
                  alt={entry.title[locale]}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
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
            </div>
          </article>
        ))}
      </div>

      {zoomed?.image && (
        <ImageLightbox
          src={assetUrl(zoomed.image)}
          caption={zoomed.title[locale]}
          closeLabel={closeLabel}
          onClose={() => setZoomed(null)}
        />
      )}
    </>
  );
};
