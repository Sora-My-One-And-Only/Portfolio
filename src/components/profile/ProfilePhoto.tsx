import { useState, type FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { PROFILE_PHOTO_CAPTION } from '../../content/profile/introduction';
import photo from '../../assets/photos/profile-fuji.webp';
import { ImageLightbox } from '../common/ImageLightbox';

const CLOSE_LABEL: Record<Locale, string> = { ja: '閉じる', zh: '关闭', en: 'Close' };

/**
 * 自己紹介ページの本人写真。狭い画面では 4:3 の横長、広い画面では隣の基本情報の表と同じ高さまで伸ばす。
 * 切り抜くときも左の朝日が残るよう、中心を少し左に寄せる。クリックで拡大する。
 * 説明は画面には出さず、代替テキストと拡大表示にだけ使う。夜は周りの暗さに合わせて少し暗くする。
 */
export const ProfilePhoto: FC<{ locale: Locale }> = ({ locale }) => {
  const [zoomed, setZoomed] = useState(false);
  const caption = PROFILE_PHOTO_CAPTION[locale];

  return (
    <figure className="m-0 h-full flex flex-col">
      <button
        type="button"
        onClick={() => setZoomed(true)}
        className="group block w-full aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-[280px] overflow-hidden border border-[var(--c-rule)] bg-[var(--c-inset)] cursor-zoom-in"
      >
        <img
          src={photo}
          alt={caption}
          width={1600}
          height={1200}
          loading="lazy"
          className="w-full h-full object-cover object-[42%_50%] dark:brightness-[0.82] transition-[transform,filter] duration-700 group-hover:scale-[1.03]"
        />
      </button>

      {zoomed && (
        <ImageLightbox src={photo} caption={caption} closeLabel={CLOSE_LABEL[locale]} onClose={() => setZoomed(false)} />
      )}
    </figure>
  );
};
