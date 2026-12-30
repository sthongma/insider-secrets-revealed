import { useEffect, useState } from 'react';

const read = () => ({ width: document.documentElement.clientWidth, height: window.innerHeight });

/** ขนาดจอ เปลี่ยนเมื่อหมุนเครื่องหรือย่อหน้าต่างเท่านั้น แถบที่อยู่ของมือถือหดแล้วไพ่จึงไม่ขยับ */
export const useScreenSize = () => {
  const [size, setSize] = useState(read);

  useEffect(() => {
    const handleResize = () => setSize(old => (read().width === old.width ? old : read()));
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
};
