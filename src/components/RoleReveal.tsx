import React, { useEffect, useRef, useState } from 'react';
import { Button } from "@/components/ui/button";
import HeroCard, { HeroCardHandle } from "@/components/HeroCard";
import { jolt, move, SLAM } from "@/game/motion";
import { whoosh } from "@/game/sound";
import { Player, ROLE_NAMES } from "@/types";
import { useTapGuard } from "@/hooks/use-tap-guard";
import { useSavedState } from "@/utils/savedGame";

interface RoleRevealProps {
  players: Player[];
  secretWord: string;
  onAllRolesRevealed: () => void;
}

const RoleReveal: React.FC<RoleRevealProps> = ({ players, secretWord, onAllRolesRevealed }) => {
  const [index, setIndex] = useSavedState<number>('revealIndex', () => 0);
  // ปิดอยู่ -> เปิดไพ่แล้ว -> เห็นคำลับแล้ว จึงส่งต่อได้
  const [step, setStep] = useState<'down' | 'up' | 'read'>('down');
  const card = useRef<HeroCardHandle>(null);
  const plate = useRef<HTMLDivElement>(null);
  const busy = useRef<boolean>(false);
  const landed = useRef<Promise<void>>(Promise.resolve());
  const canTap = useTapGuard(`${index}-${step}`);

  const player = players[index];
  const last = index === players.length - 1;
  const word = player.role === 'citizen' ? 'คุณไม่รู้' : secretWord;

  // ไพ่ของคนถัดไปฟาดลงมา
  useEffect(() => {
    landed.current = move(card.current.el, [
      { transform: 'translateY(-20vh) scale(2.6) rotate(-14deg)', opacity: 0 },
      { transform: 'none', opacity: 1 },
    ], { duration: 320, easing: SLAM }).then(jolt);
  }, [index]);

  const handleReveal = async () => {
    if (!canTap() || busy.current || step !== 'down') return;
    busy.current = true;
    // แตะตอนไพ่ยังลงไม่ถึง ไม่ทิ้งการแตะ รอแล้วพลิกให้เลย
    await landed.current;
    setStep('up');
    await card.current?.flip(true);
    if (!plate.current) return;
    // ทุกบทได้ป้ายแบบเดียวกัน ท่าเดียวกัน เสียงเดียวกัน คนข้าง ๆ จึงดูไม่ออกว่าใครได้คำลับ
    whoosh();
    plate.current.style.visibility = 'visible';
    await move(plate.current, [{ transform: 'translateX(-110vw) skewX(-30deg)' }, { transform: 'skewX(-8deg)' }], { duration: 480 });
    busy.current = false;
    setStep('read');
  };

  const handleNext = async () => {
    if (!canTap() || busy.current) return;
    busy.current = true;
    plate.current.style.visibility = '';
    setStep('up');
    await card.current?.flip(false, 420);
    if (!card.current) return;
    whoosh();
    await move(card.current.el, [{ transform: 'none' }, { transform: 'translateX(120vw) rotate(40deg)' }], { duration: 300, easing: 'ease-in' });
    if (!card.current) return;
    if (last) return onAllRolesRevealed();
    setIndex(index + 1);
    setStep('down');
    busy.current = false;
  };

  return (
    <main className="scene">
      <p className="mt-[1.4vh] text-[17px] text-game-soft">คนที่ {index + 1} จาก {players.length} · {step === 'down' ? 'ส่งเครื่องให้' : 'ไพ่ของ'}</p>
      <h3 className="shout player-name w-full leading-tight [overflow-wrap:anywhere]" data-long={player.name.length > 12 || undefined}>{player.name}</h3>

      <div className="deal">
        <HeroCard
          key={player.id}
          ref={card}
          role={player.role}
          label={step === 'down' ? `ดูไพ่ของ ${player.name}` : `${player.name} ${ROLE_NAMES[player.role]}`}
          up={false}
          tilting
          onTap={handleReveal}
        />
      </div>

      <div className="mb-auto grid w-full justify-items-center [&>*]:[grid-area:1/1]">
        <p className={`pt-6 text-xl ${step === 'down' ? '' : 'invisible'}`}>แตะไพ่ ดูคนเดียว</p>
        <div ref={plate} className="plate">
          <small>คำลับ</small>
          <b data-long={word.length > 13 || undefined}>{word}</b>
        </div>
      </div>

      <div className="min-h-16 w-full pt-2">
        {step === 'read' && (
          <Button size="lg" className="w-full" onClick={handleNext}>{last ? 'คว่ำไพ่ เริ่มเกม' : 'คว่ำไพ่ ส่งต่อ'}</Button>
        )}
      </div>
    </main>
  );
};

export default RoleReveal;
