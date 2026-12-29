import { useLayoutEffect, useRef } from 'react';

const GUARD_MS = 500;

// กันกดเบิ้ล: หน้าจอเพิ่งเปลี่ยน ปุ่มใหม่อาจมาอยู่ใต้นิ้วเดิม จึงยังไม่รับการกดครึ่งวินาที
export const useTapGuard = (step: unknown) => {
  const changedAt = useRef(0);

  useLayoutEffect(() => {
    changedAt.current = performance.now();
  }, [step]);

  return () => performance.now() - changedAt.current >= GUARD_MS;
};
