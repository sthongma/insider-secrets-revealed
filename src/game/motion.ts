import { useEffect } from 'react';
import { drumroll, thud } from '@/game/sound';

// การเคลื่อนไหวทั้งเกมอยู่ที่นี่ คนที่ตั้งเครื่องให้ลดการเคลื่อนไหวจะเห็นผลทันทีโดยไม่มีท่า
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const SLAM = 'cubic-bezier(.5,0,1,.6)';

export const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, calm ? Math.min(ms, 50) : ms));

/** เล่นท่าแล้วค้างที่ท่าสุดท้าย */
export const move = async (el: Element, frames: Keyframe[], options: KeyframeAnimationOptions = {}) => {
  const animation = el.animate(frames, {
    duration: 500, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both', ...options, ...(calm ? { duration: 1, delay: 0 } : {}),
  });
  try {
    await animation.finished;
    animation.commitStyles();
  } catch {
    // ชิ้นนั้นหายจากหน้าไปแล้ว
  }
  animation.cancel();
};

export const vibrate = (pattern: number | number[]) => {
  if (!calm) navigator.vibrate?.(pattern);
};

/** สั่นแรงขึ้นเรื่อย ๆ ก่อนพลิก */
export const shake = async (el: HTMLElement, ms: number) => {
  const steps = 22;
  const frames = Array.from({ length: steps + 1 }, (_, i) => {
    const k = i / steps;
    const a = i === 0 || i === steps ? 0 : (0.6 + k * k * 5) * (i % 2 ? 1 : -1);
    return { transform: `translate(${a * 0.9}px, ${-k * 6}px) rotate(${a}deg) scale(${1 + k * 0.06})` };
  });
  vibrate([20, 90, 20, 80, 30, 60, 40, 40, 60, 20, 90]);
  if (!calm) drumroll(ms);
  await move(el, frames, { duration: ms, easing: 'linear' });
  el.style.transform = '';
};

/** ทั้งจอสะเทือน พร้อมเสียงฟาด */
export const jolt = () => {
  thud();
  const scene = document.querySelector('.scene');
  if (calm || !scene) return;
  scene.animate(
    ['0 0', '-9px 6px', '8px -5px', '-5px 3px', '3px -2px', '0 0'].map(translate => ({ translate })),
    { duration: 380, easing: 'linear' },
  );
};

export const centreOf = (el: Element): [number, number] => {
  const box = el.getBoundingClientRect();
  return [box.left + box.width / 2, box.top + box.height / 2];
};

interface Shard { x: number; y: number; vx: number; vy: number; angle: number; spin: number; size: number; colour: string; life: number }

let canvas: HTMLCanvasElement | undefined;
let shards: Shard[] = [];
let running = false;

const draw = () => {
  const context = canvas.getContext('2d');
  const ratio = canvas.width / innerWidth;
  context.clearRect(0, 0, canvas.width, canvas.height);
  shards = shards.filter(s => s.life > 0 && s.y < innerHeight + 60);
  for (const s of shards) {
    s.vy = (s.vy + 0.28) * 0.985;
    s.vx *= 0.985;
    s.x += s.vx;
    s.y += s.vy;
    s.angle += s.spin;
    s.life -= 1;
    context.save();
    context.scale(ratio, ratio);
    context.translate(s.x, s.y);
    context.rotate(s.angle);
    context.globalAlpha = Math.min(1, s.life / 24);
    context.fillStyle = s.colour;
    context.beginPath();
    context.moveTo(-s.size * 0.6, s.size * 0.3);
    context.lineTo(s.size * 0.7, 0);
    context.lineTo(-s.size * 0.2, -s.size * 0.4);
    context.fill();
    context.restore();
  }
  running = shards.length > 0;
  if (running) requestAnimationFrame(draw);
  else canvas.width = 0; // คืนหน่วยความจำของผืนเต็มจอ burst ครั้งหน้าตั้งขนาดใหม่เอง
};

/** เศษกระดาษแตกออกจากจุดหนึ่ง วาดบน canvas ผืนเดียว และหยุดเองเมื่อไม่มีอะไรลอยอยู่ */
export const burst = (x: number, y: number, { colours, count, power = 13, big = false, life = 60 }: {
  colours: string[]; count: number; power?: number; big?: boolean; life?: number;
}) => {
  if (calm) return;
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.className = 'fx';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);
  }
  const ratio = Math.min(2, devicePixelRatio || 1);
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = power * (0.3 + Math.random() * 0.8);
    shards.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 4,
      angle: angle * 3, spin: (Math.random() - 0.5) * 0.3,
      size: (big ? 9 : 6) + Math.random() * (big ? 13 : 7),
      colour: colours[i % colours.length], life: life * (0.6 + Math.random() * 0.5),
    });
  }
  if (!running) {
    running = true;
    requestAnimationFrame(draw);
  }
};

/** สีฉากหลังทั้งจอ: ชมพู = คนในชนะหรือเวลาใกล้หมด · เขียว = ชาวเมืองชนะ */
export const useMood = (mood: 'pink' | 'lime' | null) => {
  useEffect(() => {
    if (!mood) return;
    document.body.dataset.mood = mood;
    return () => {
      delete document.body.dataset.mood;
    };
  }, [mood]);
};
