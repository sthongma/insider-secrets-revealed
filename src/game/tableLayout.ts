// ตำแหน่งไพ่บนโต๊ะจับคนใน: หนึ่งใบกลางจอ ที่เหลือเป็นพัดในมือ
// คำนวณจากขนาดจออย่างเดียว รีเฟรชแล้วไพ่จึงกลับมาอยู่ที่เดิม

export interface Spot {
  x: number;
  y: number;
  angle: number;
  scale: number;
}

interface TableLayout {
  cardWidth: number;
  height: number;
  /** กรอบกลางจอ */
  frame: { width: number; height: number; top: number };
  spots: (centreIndex: number | null) => Spot[];
}

const RATIO = 1.4;
const NAME_TAG = 24;
const HAT = 18; // หมวกกับฮู้ดโผล่พ้นกรอบไพ่

export const tableLayout = (count: number, screenWidth: number, screenHeight: number): TableLayout => {
  // ตรงกับ .stage (440px) · .scene (px-4) · จอเตี้ย (max-height: 700px) ใน index.css
  const width = Math.min(screenWidth, 440) - 32;
  const small = screenHeight <= 700;
  const rows = count > 8 ? 2 : 1;
  const cardWidth = rows === 2 ? (small ? 56 : 62) : count <= 4 ? 92 : 86;
  const cardHeight = cardWidth * RATIO;
  const centreWidth = Math.round(
    small ? Math.min(width * 0.4, screenHeight * (rows === 2 ? 0.13 : 0.18)) : Math.min(width * 0.46, screenHeight * (rows === 2 ? 0.15 : 0.23), 178),
  );
  const scale = centreWidth / cardWidth;
  const centreHeight = centreWidth * RATIO;
  const frameHeight = centreHeight + NAME_TAG * scale + 14;
  const handTop = HAT + frameHeight + (small ? 6 : 26);
  const rowHeight = cardHeight + NAME_TAG + 6;

  const spots = (centreIndex: number | null): Spot[] => {
    const inHand = count - (centreIndex === null ? 0 : 1);
    const perRow = Math.ceil(inHand / rows);
    let next = 0;
    return Array.from({ length: count }, (_, i) => {
      // ไพ่ขยายจากขอบล่าง จึงเลื่อนลงให้ขอบบนอยู่ที่เดิม
      if (i === centreIndex) return { x: 0, y: HAT + cardHeight * (scale - 1), angle: 0, scale };
      const place = next++;
      const row = Math.floor(place / perRow);
      const inRow = Math.min(perRow, inHand - row * perRow);
      const fromMiddle = (place % perRow) - (inRow - 1) / 2;
      const gap = Math.min(cardWidth + 6, (width - cardWidth - 14) / Math.max(1, inRow - 1));
      return { x: fromMiddle * gap, y: handTop + row * rowHeight + fromMiddle ** 2 * 2, angle: fromMiddle * 3.2, scale: 1 };
    });
  };

  return {
    cardWidth,
    height: handTop + rows * rowHeight + (small ? 6 : 14),
    frame: { width: centreWidth + 16, height: frameHeight, top: HAT - 8 },
    spots,
  };
};

export const spotTransform = ({ x, y, angle, scale }: Spot) =>
  `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`;
