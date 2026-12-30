import React, { useEffect, useState } from 'react';
import { Pin } from 'lucide-react';
import { Player, ROLE_NAMES } from "@/types";
import { useTapGuard } from "@/hooks/use-tap-guard";

interface SuspectCardProps {
  player: Player;
  large: boolean;
  opened: boolean;
  pinned: boolean;
  /** ผลออกแล้ว การ์ดที่ยังคว่ำจึงถอยไปเป็นฉากหลัง */
  dimmed: boolean;
  /** ส่งมา = กำลังเลือกคนที่สงสัย แตะแล้วเลือก ยังไม่เปิด */
  onPick?: (playerId: number) => void;
  onOpened: (playerId: number) => void;
}

const SHAKE_MS = 1500;
const FLIP_MS = 800;

const FACE = 'absolute inset-0 rounded-xl shadow-md p-2 flex flex-col items-center justify-center text-center [backface-visibility:hidden] [-webkit-backface-visibility:hidden]';

// การ์ดคว่ำของผู้เล่น: แตะ -> สั่นให้ลุ้น -> พลิก -> จึงบอกว่าเปิดแล้ว
const SuspectCard: React.FC<SuspectCardProps> = ({ player, large, opened, pinned, dimmed, onPick, onOpened }) => {
  const [stage, setStage] = useState<'down' | 'shaking' | 'flipping'>('down');
  const canTap = useTapGuard(player.id);
  const faceUp = opened || stage === 'flipping';
  const longName = player.name.length > 10;
  const name = `w-full truncate font-bold ${large ? (longName ? 'text-sm' : 'text-lg') : (longName ? 'text-xs' : 'text-sm')}`;
  const face = `${FACE} ${pinned ? 'ring-4 ring-amber-400' : ''}`;

  useEffect(() => {
    if (opened || stage === 'down') return;
    const timer = stage === 'shaking'
      ? setTimeout(() => setStage('flipping'), SHAKE_MS)
      : setTimeout(() => onOpened(player.id), FLIP_MS);
    return () => clearTimeout(timer);
  }, [stage, opened, player.id, onOpened]);

  const handleTap = () => {
    if (!canTap() || opened || stage !== 'down') return;
    if (onPick) onPick(player.id);
    else setStage('shaking');
  };

  return (
    <div className={`relative aspect-[3/4] ${large ? 'w-[calc((100%-0.75rem)/2)] md:w-[calc((100%-2.25rem)/4)]' : 'w-[calc((100%-1.5rem)/3)] md:w-[calc((100%-3rem)/5)]'}`}>
      <button
        type="button"
        aria-label={faceUp ? `${player.name} ${ROLE_NAMES[player.role]}` : `${onPick ? 'เลือก' : 'เปิดการ์ด'} ${player.name}`}
        className={`block w-full h-full rounded-xl transition-opacity [perspective:1000px] ${dimmed && !faceUp && stage === 'down' ? 'opacity-50' : ''} ${stage === 'shaking' && !opened ? 'animate-card-shake' : ''}`}
        onClick={handleTap}
      >
        <span
          className="relative block w-full h-full [transform-style:preserve-3d] transition-transform ease-in-out"
          style={{ transitionDuration: `${FLIP_MS}ms`, transform: faceUp ? 'rotateY(180deg)' : undefined }}
        >
          <span className={`${face} bg-game-primary text-white`}>
            {pinned && (
              <span className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-amber-400 text-gray-900 flex items-center justify-center">
                <Pin className="w-4 h-4" aria-hidden />
              </span>
            )}
            <span className={`font-bold ${large ? 'text-6xl' : 'text-4xl'}`}>?</span>
            <span className={name}>{player.name}</span>
          </span>
          <span className={`${face} gap-1 [transform:rotateY(180deg)] ${player.role === 'insider' ? 'bg-game-accent text-white' : 'bg-gray-200 text-gray-700'}`}>
            {/* ยังไม่ใส่บทบาทลงหน้าเว็บจนกว่าการ์ดจะพลิก */}
            {faceUp && (
              <>
                <span className={name}>{player.name}</span>
                <span className={`font-bold whitespace-nowrap ${large ? 'text-2xl' : 'text-base'}`}>{ROLE_NAMES[player.role]}</span>
              </>
            )}
          </span>
        </span>
      </button>
    </div>
  );
};

export default SuspectCard;
