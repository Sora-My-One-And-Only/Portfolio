import { useEffect, useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { RIFT_WORDS, TEAM_CHAT } from '../../../content/world-words/rift';
import { useTold } from '../useTold';

/** 毒が効く回数と、間（ミリ秒）・数字が消えるまで */
const TICKS = 6, EVERY = 430, FLOATS = 900;
/** チャットの 1 行ごとの間と、最後の行のあと、消えるまで */
const TYPES = 850, STAYS = 4200;

interface Hit { id: number; x: number; y: number; dose: number }

/** 茂みのきのこの粉を浴びたマウスから、毒の数字が出る。指で触る端末では、最後に触った所から */
const RiftVenom: FC = () => {
  const dosed = useTold('venom');
  const [hits, setHits] = useState<Hit[]>([]);
  useEffect(() => {
    let at = [innerWidth * 0.9, innerHeight * 0.8];
    const follow = (event: PointerEvent) => { at = [event.clientX, event.clientY]; };
    addEventListener('pointermove', follow, { passive: true });
    addEventListener('pointerdown', follow, { passive: true });
    let timer = 0;
    if (dosed) {
      let left = TICKS;
      const bite = () => {
        const hit = { id: Math.random(), x: at[0] + (Math.random() - 0.5) * 30, y: at[1] - 14, dose: 9 + Math.floor(Math.random() * 5) };
        setHits(all => [...all, hit]);
        setTimeout(() => setHits(all => all.filter(({ id }) => id !== hit.id)), FLOATS);
        if (--left) timer = window.setTimeout(bite, EVERY);
      };
      bite();
    }
    return () => {
      clearTimeout(timer);
      removeEventListener('pointermove', follow);
      removeEventListener('pointerdown', follow);
    };
  }, [dosed]);
  return <div className="rf-venom" aria-hidden="true">{hits.map(({ id, x, y, dose }) => <b key={id} style={{ left: x, top: y }}>{dose}</b>)}</div>;
};

/** 地面を押しすぎたときの、チームのチャット。1 行ずつ増えて、しばらくすると消える */
const RiftChat: FC<{ locale: Locale }> = ({ locale }) => {
  const turn = Number(useTold('chat'));
  const [lines, setLines] = useState(0);
  const said = TEAM_CHAT[locale][(turn + TEAM_CHAT[locale].length - 1) % TEAM_CHAT[locale].length];
  useEffect(() => {
    if (!turn) return;
    setLines(1);
    // 仲間の言葉のあとに、止められたという知らせが 1 行出る
    const timers = Array.from({ length: said.length }, (_, i) => setTimeout(() => setLines(i + 2), TYPES * (i + 1)));
    timers.push(setTimeout(() => setLines(0), TYPES * said.length + STAYS));
    return () => { timers.forEach(clearTimeout); setLines(0); };
  }, [turn, said]);
  if (!turn || !lines) return null;
  return (
    <div className="rf-chat" role="log" aria-label={RIFT_WORDS[locale].chat}>
      {said.slice(0, lines).map(([who, words], i) => <p key={i}><b>{who}</b>{words}</p>)}
      {lines > said.length && <p data-hush>{RIFT_WORDS[locale].hush}</p>}
    </div>
  );
};

/** 広場の彩蛋のうち、画面に留まる字：毒の数字と、チャット */
export const RiftBattle: FC<{ locale: Locale }> = ({ locale }) => <><RiftVenom /><RiftChat locale={locale} /></>;
