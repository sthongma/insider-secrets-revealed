import React, { useEffect, useRef, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import HeroCard, { HeroCardHandle } from "@/components/HeroCard";
import { burst, centreOf, jolt, move, SLAM, sleep } from "@/game/motion";
import { PlayerRole } from "@/types";

interface GameStartProps {
  onStartGame: () => void;
}

// คนในลงทีหลังสุดและอยู่หน้าสุด
const TRIO: { role: PlayerRole; at: string }[] = [
  { role: 'master', at: 'translate(-62%, -4%) rotate(-11deg) scale(.86)' },
  { role: 'citizen', at: 'translate(62%, -4%) rotate(11deg) scale(.86)' },
  { role: 'insider', at: 'none' },
];

const RULES = [
  'ทุกคนได้บทบาทแบบสุ่ม มีผู้คุมเกม 1 คน คนใน 1 คน ที่เหลือเป็นชาวเมือง',
  'ผู้คุมเกมกับคนในเท่านั้นที่รู้คำลับ',
  'ถามผู้คุมเกมได้เฉพาะคำถามที่ตอบว่า ใช่ / ไม่ใช่ / ไม่รู้',
  'ทายคำลับให้ถูกใน 5 นาที ไม่ทันแพ้ทั้งวง',
  'ทายถูกแล้ว นับสามแล้วชี้พร้อมกันว่าใครเป็นคนใน',
  'แตะไพ่คนที่โดนชี้มากสุด แล้วเปิดไพ่ใครก่อนก็ได้ เลือกถูกคน ชาวเมืองชนะ เลือกผิด คนในชนะ',
  'ชาวเมืองชนะได้คนละ 1 แต้ม รวมผู้คุมเกม คนในชนะได้ 2 แต้ม ครบทุกตาแล้วใครมากสุดชนะ',
];

const GameStart: React.FC<GameStartProps> = ({ onStartGame }) => {
  const [showRules, setShowRules] = useState<boolean>(false);
  const cards = useRef<(HeroCardHandle | null)[]>([]);

  useEffect(() => {
    let left = false;
    (async () => {
      const all = cards.current.map(card => card.el);
      all.forEach(el => { el.style.opacity = '0'; });
      for (const [i, el] of all.entries()) {
        await move(el, [{ transform: 'translateY(-30vh) scale(3)', opacity: 0 }, { transform: TRIO[i].at, opacity: 1 }], { duration: 300, easing: SLAM });
        if (left) return;
        jolt();
        const [x, y] = centreOf(el);
        burst(x, y - 30, { colours: ['#fff', '#ffdd33'], count: 14, power: 9, life: 40 });
        await sleep(110);
        if (left) return;
      }
    })();
    return () => { left = true; };
  }, []);

  // มือถือเก็บเกมไว้เปิดตอนไม่มีเน็ต (vite.config.ts) พอเกมตัวใหม่มาถึงให้เปลี่ยนเฉพาะที่หน้าแรก ไม่รีเฟรชกลางเกม
  useEffect(() => {
    const worker = navigator.serviceWorker;
    if (!worker?.controller) return;
    const reload = () => location.reload();
    worker.addEventListener('controllerchange', reload);
    return () => worker.removeEventListener('controllerchange', reload);
  }, []);

  return (
    <main className="scene justify-between">
      <div>
        <h1 className="shout mt-[3vh] text-[min(20.5vw,90px)] leading-[1.12] -rotate-[4deg]">
          เกมจับ<span className="block text-[1.22em] text-game-yellow">คนใน</span>
        </h1>
        <p className="mt-2.5 text-lg">ใครรู้คำลับอยู่ก่อนแล้ว?</p>
      </div>

      <div className="trio">
        {TRIO.map(({ role, at }, i) => (
          <HeroCard key={role} ref={card => { cards.current[i] = card; }} role={role} up tilting />
        ))}
      </div>

      <div className="w-full">
        <Button size="lg" className="w-full" onClick={onStartGame}>เริ่มเกม</Button>
        <Button variant="link" onClick={() => setShowRules(true)}>วิธีเล่น</Button>
      </div>

      <Dialog open={showRules} onOpenChange={setShowRules}>
        <DialogContent className="max-h-[88dvh] overflow-y-auto">
          <DialogTitle>วิธีเล่น</DialogTitle>
          <DialogDescription className="sr-only">กติกาและการนับคะแนน</DialogDescription>
          <ol className="space-y-2 text-left leading-snug">
            {RULES.map((rule, i) => (
              <li key={rule} className="flex gap-3">
                <span className="shout w-6 shrink-0 text-xl leading-snug text-game-yellow">{i + 1}</span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>
          <Button className="w-full" onClick={() => setShowRules(false)}>เข้าใจแล้ว</Button>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default GameStart;
