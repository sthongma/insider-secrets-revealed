import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { heroBack, heroFront, HERO_DEFS } from "@/game/heroArt";
import { move, shake } from "@/game/motion";
import { snap } from "@/game/sound";
import { PlayerRole } from "@/types";

export interface HeroCardHandle {
  el: HTMLButtonElement;
  flip: (up: boolean, ms?: number) => Promise<void>;
  shake: () => Promise<void>;
}

interface HeroCardProps {
  role: PlayerRole;
  /** ไม่ใส่ = ไพ่ประดับ แตะไม่ได้ */
  label?: string;
  up: boolean;
  /** รอก่อนพลิกเมื่อ up เปลี่ยน ใช้ให้หลายใบพลิกไล่กัน */
  flipDelay?: number;
  /** เอียงตามนิ้ว */
  tilting?: boolean;
  onTap?: () => void;
}

const SHAKE_MS = 1400;
const FLIP_MS = 560;
const DEPTH = 'perspective(900px)';

/** วางครั้งเดียวในหน้า ไพ่ทุกใบอ้างถึง */
export const HeroDefs = () => (
  <svg width="0" height="0" className="absolute" aria-hidden="true">
    <defs dangerouslySetInnerHTML={{ __html: HERO_DEFS }} />
  </svg>
);

const HeroCard = forwardRef<HeroCardHandle, HeroCardProps>(({ role, label, up, flipDelay = 0, tilting = false, onTap }, ref) => {
  const [shown, setShown] = useState<boolean>(up);
  const shownNow = useRef<boolean>(up);
  const button = useRef<HTMLButtonElement>(null);
  const lift = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  // สลับหน้าไพ่ตอนไพ่ตั้งฉากกับจอ จึงไม่ต้องพึ่ง backface-visibility
  const flip = useCallback(async (next: boolean, ms = FLIP_MS) => {
    if (shownNow.current === next) return;
    shownNow.current = next;
    snap();
    move(lift.current, [{ transform: 'none' }, { transform: 'translateY(-14px) scale(1.07)', offset: 0.45 }, { transform: 'none' }], { duration: ms, easing: 'ease-in-out' });
    await move(inner.current, [{ transform: `${DEPTH} rotateY(0deg)` }, { transform: `${DEPTH} rotateY(90deg)` }], { duration: ms * 0.42, easing: 'cubic-bezier(.6,0,.9,.4)' });
    if (!inner.current) return;
    flushSync(() => setShown(next));
    await move(inner.current, [{ transform: `${DEPTH} rotateY(-90deg)` }, { transform: `${DEPTH} rotateY(10deg)`, offset: 0.7 }, { transform: `${DEPTH} rotateY(0deg)` }], { duration: ms * 0.58 });
    if (inner.current) inner.current.style.transform = '';
  }, []);

  useEffect(() => {
    if (up === shownNow.current) return;
    const timer = setTimeout(() => flip(up), flipDelay);
    return () => clearTimeout(timer);
  }, [up, flipDelay, flip]);

  useImperativeHandle(ref, () => ({
    get el() { return button.current; },
    flip,
    shake: () => shake(lift.current, SHAKE_MS),
  }), [flip]);

  const lean = (el: HTMLElement, x: number, y: number) => {
    el.style.setProperty('--ry', `${x * 16}deg`);
    el.style.setProperty('--rx', `${-y * 16}deg`);
  };

  const handleLean = (e: React.PointerEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    lean(e.currentTarget, (e.clientX - box.left) / box.width - 0.5, (e.clientY - box.top) / box.height - 0.5);
  };

  return (
    <button
      ref={button}
      type="button"
      className="hero-card"
      aria-label={label}
      aria-hidden={!label || undefined}
      tabIndex={label ? undefined : -1}
      onClick={onTap}
      onPointerMove={tilting ? handleLean : undefined}
      onPointerLeave={tilting ? e => lean(e.currentTarget, 0, 0) : undefined}
    >
      <span ref={lift} className="block w-full h-full">
        <span ref={inner} className="block w-full h-full">
          {/* หน้าไพ่ใส่ลงหน้าเว็บเมื่อพลิกแล้วเท่านั้น */}
          {shown ? (
            <span key="front" className="hero-face">
              <span className="contents" dangerouslySetInnerHTML={{ __html: heroFront[role] }} />
              <span className="hero-foil" />
            </span>
          ) : (
            <span key="back" className="hero-face" dangerouslySetInnerHTML={{ __html: heroBack }} />
          )}
        </span>
      </span>
    </button>
  );
});
HeroCard.displayName = 'HeroCard';

export default HeroCard;
