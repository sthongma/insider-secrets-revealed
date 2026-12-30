import { useEffect, useState } from 'react';

// เกมที่เล่นค้างอยู่เก็บไว้ในเครื่อง เผื่อหน้าเว็บรีเฟรชหรือถูกปิดกลางเกม
const KEY = 'insider-game';
const PLAYER_KEYS = ['playerNames', 'playerCount', 'totalRounds', 'roundsDone', 'scores'];
const EXPIRES_MS = 3 * 60 * 60 * 1000;

type Saved = Record<string, unknown>;

const keepPlayers = (saved: Saved): Saved => {
  Object.keys(saved).forEach(key => {
    if (!PLAYER_KEYS.includes(key)) delete saved[key];
  });
  return saved;
};

const load = (): Saved => {
  try {
    const { savedAt, ...saved } = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    if (Date.now() - savedAt < EXPIRES_MS) return saved;
    // เกมเก่าเกินไป เก็บไว้แค่ชื่อผู้เล่นกับคะแนน
    return keepPlayers(saved);
  } catch {
    return {};
  }
};

const saved = load();

const store = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...saved, savedAt: Date.now() }));
  } catch {
    // เก็บไม่ได้ (โหมดส่วนตัวบางเบราว์เซอร์) ยังเล่นได้ แต่รีเฟรชแล้วเกมหาย
  }
};

// ล้างเกมก่อนหน้า ต้องเรียกก่อนหน้าจอของรอบใหม่จะขึ้น
export const clearRound = () => {
  keepPlayers(saved);
};

export const useSavedState = <T>(key: string, initial: () => T) => {
  const [value, setValue] = useState<T>(() => (key in saved ? (saved[key] as T) : initial()));

  useEffect(() => {
    saved[key] = value;
    store();
  }, [key, value]);

  return [value, setValue] as const;
};
