import React, { useEffect, useState } from 'react';
import { Pin } from 'lucide-react';
import { Player, ROLE_NAMES } from "@/types";
import { useTapGuard } from "@/hooks/use-tap-guard";

interface SuspectCardProps {
  player: Player;
  large: boolean;
  opened: boolean;
  pinned: boolean;
  /** ไม่ส่งมา = ปักหมุดไม่ได้แล้ว */
  onPin?: (playerId: number) => void;
  onOpened: (playerId: number) => void;
}

const SHAKE_MS = 1500;
const FLIP_MS = 800;

const FACE = 'absolute inset-0 rounded-xl shadow-md p-2 flex flex-col items-center justify-center text-center [backface-visibility:hidden] [-webkit-backface-visibility:hidden]';

// การ์ดคว่ำของผู้เล่น: แตะ -> สั่นให้ลุ้น -> พลิก -> จึงบอกว่าเปิดแล้ว
const SuspectCard: React.FC<SuspectCardProps> = ({ player, large, opened, pinned, onPin, onOpened }) => {
  const [stage, setStage] = useState<'down' | 'shaking' | 'flipping'>('down');
  const canTap = useTapGuard(player.id);
  const faceUp = opened || stage === 'flipping';
  const name = `font-bold [overflow-wrap:anywhere] line-clamp-3 ${large ? 'text-lg' : 'text-sm'}`;

  useEffect(() => {
    if (opened || stage === 'down') return;
    const timer = stage === 'shaking'
      ? setTimeout(() => setStage('flipping'), SHAKE_MS)
      : setTimeout(() => onOpened(player.id), FLIP_MS);
    return () => clearTimeout(timer);
  }, [stage, opened, player.id, onOpened]);

  return (
    <div className={`relative aspect-[3/4] ${large ? 'w-[calc((100%-0.75rem)/2)]' : 'w-[calc((100%-1.5rem)/3)]'}`}>
      <button
        type="button"
        aria-label={faceUp ? `${player.name} ${ROLE_NAMES[player.role]}` : `เปิดการ์ด ${player.name}`}
        className={`block w-full h-full rounded-xl [perspective:1000px] ${pinned ? 'ring-4 ring-amber-400' : ''} ${stage === 'shaking' ? 'animate-card-shake' : ''}`}
        onClick={() => canTap() && !opened && stage === 'down' && setStage('shaking')}
      >
        <span
          className="relative block w-full h-full [transform-style:preserve-3d] transition-transform ease-in-out"
          style={{ transitionDuration: `${FLIP_MS}ms`, transform: faceUp ? 'rotateY(180deg)' : undefined }}
        >
          <span className={`${FACE} bg-game-primary text-white`}>
            <span className={`font-bold ${large ? 'text-6xl' : 'text-4xl'}`}>?</span>
            <span className={name}>{player.name}</span>
          </span>
          <span className={`${FACE} gap-1 [transform:rotateY(180deg)] ${player.role === 'insider' ? 'bg-game-accent text-white' : 'bg-gray-200 text-gray-700'}`}>
            {/* ยังไม่ใส่บทบาทลงหน้าเว็บจนกว่าการ์ดจะพลิก */}
            {faceUp && (
              <>
                <span className={name}>{player.name}</span>
                <span className={`font-bold ${large ? 'text-2xl' : 'text-lg'}`}>{ROLE_NAMES[player.role]}</span>
              </>
            )}
          </span>
        </span>
      </button>
      {(pinned || (onPin && !faceUp && stage === 'down')) && (
        <button
          type="button"
          aria-label={`ปักหมุด ${player.name}`}
          aria-pressed={pinned}
          disabled={!onPin}
          className="absolute top-0 right-0 w-11 h-11 flex items-center justify-center"
          onClick={() => canTap() && onPin?.(player.id)}
        >
          <span className={`w-7 h-7 rounded-full flex items-center justify-center ${pinned ? 'bg-amber-400 text-gray-900' : 'bg-white/20 text-white'}`}>
            <Pin className="w-4 h-4" aria-hidden />
          </span>
        </button>
      )}
    </div>
  );
};

export default SuspectCard;
