import React, { useEffect, useState } from 'react';
import { Player, ROLE_NAMES } from "@/types";

interface SuspectCardProps {
  player: Player;
  opened: boolean;
  canTap: () => boolean;
  onOpening: () => void;
  onOpened: (playerId: number) => void;
}

const SHAKE_MS = 1500;
const FLIP_MS = 800;

const FACE = 'absolute inset-0 rounded-xl shadow-lg p-4 flex flex-col items-center justify-center gap-4 text-center [backface-visibility:hidden] [-webkit-backface-visibility:hidden]';

// การ์ดคว่ำของคนที่วงชี้: แตะ -> สั่นให้ลุ้น -> พลิก -> จึงบอกว่าเปิดแล้ว
const SuspectCard: React.FC<SuspectCardProps> = ({ player, opened, canTap, onOpening, onOpened }) => {
  const [stage, setStage] = useState<'down' | 'shaking' | 'flipping'>('down');
  const faceUp = opened || stage === 'flipping';
  const isInsider = player.role === 'insider';

  useEffect(() => {
    if (opened || stage === 'down') return;
    const timer = stage === 'shaking'
      ? setTimeout(() => setStage('flipping'), SHAKE_MS)
      : setTimeout(() => onOpened(player.id), FLIP_MS);
    return () => clearTimeout(timer);
  }, [stage, opened, player.id, onOpened]);

  const handleTap = () => {
    if (opened || stage !== 'down' || !canTap()) return;
    onOpening();
    setStage('shaking');
  };

  return (
    <button
      type="button"
      className={`suspect-card w-52 h-72 rounded-xl [perspective:1000px] ${stage === 'shaking' ? 'animate-card-shake' : ''}`}
      onClick={handleTap}
    >
      <span
        className="relative block w-full h-full [transform-style:preserve-3d] transition-transform ease-in-out"
        style={{ transitionDuration: `${FLIP_MS}ms`, transform: faceUp ? 'rotateY(180deg)' : undefined }}
      >
        <span className={`${FACE} bg-game-primary text-white`} aria-hidden={faceUp}>
          <span className="text-7xl font-bold">?</span>
          <span className="text-xl font-bold [overflow-wrap:anywhere]">{player.name}</span>
        </span>
        <span className={`${FACE} [transform:rotateY(180deg)] ${isInsider ? 'bg-game-accent text-white' : 'bg-game-neutral text-gray-600'}`}>
          {/* ยังไม่ใส่บทบาทลงหน้าเว็บจนกว่าการ์ดจะพลิก */}
          {faceUp && (
            <>
              <span className="text-xl [overflow-wrap:anywhere]">{player.name}</span>
              <span className="text-4xl font-bold">{ROLE_NAMES[player.role]}</span>
            </>
          )}
        </span>
      </span>
    </button>
  );
};

export default SuspectCard;
