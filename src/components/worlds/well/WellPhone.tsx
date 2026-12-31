import { useEffect, type FC } from 'react';
import { PERSONAL } from '../../../content/personal';
import { point } from '../../../lib/stage/egg';
import { useTold } from '../useTold';
import { HANDSET, PHONE, PHONE_INK, WAVE } from './phone-art';
import { PixelArt } from './PixelArt';

/**
 * 連絡先の電話。石の台に載っていて、ときどきひとりでに鳴り、指しても鳴る（受話器が、1 ドットずつ跳ねる。音は出さない）。
 * いつ鳴るかは、うしろの景色が決める（lib/scene/well-beasts.ts）。鳴ると、そばの猫が、電話のほうを見る
 */
export const WellPhone: FC = () => {
  const ringing = useTold('ring') === 'on';
  // 指したまま、この章を離れても、鳴り続けないように
  useEffect(() => () => point('phone', false), []);
  return (
    <a className="wl-phone" href={`mailto:${PERSONAL.email}`} tabIndex={-1} aria-hidden="true" data-ring={ringing || undefined} onPointerEnter={() => point('phone', true)} onPointerLeave={() => point('phone', false)}>
      <PixelArt rows={PHONE} colors={PHONE_INK} />
      <span>
        <PixelArt rows={HANDSET} colors={PHONE_INK} />
        <PixelArt rows={WAVE} colors={PHONE_INK} className="wl-wave" />
        <PixelArt rows={WAVE} colors={PHONE_INK} className="wl-wave" />
      </span>
    </a>
  );
};
