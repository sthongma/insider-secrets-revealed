import { useEffect, useState } from 'react';

// เกมที่เล่นค้างอยู่เก็บไว้ในเครื่อง เผื่อหน้าเว็บรีเฟรชหรือถูกปิดกลางเกม
const KEY = 'insider-game';
const ROUND_KEYS = ['revealIndex', 'voterIndex', 'votes', 'timeLeft', 'timerActive', 'endsAt'];
const EXPIRES_MS = 3 * 60 * 60 * 1000;

type Saved = Record<string, unknown>;

const load = (): Saved => {
  try {
    const { savedAt, ...saved } = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    if (Date.now() - savedAt < EXPIRES_MS) return saved;
    // เกมเก่าเกินไป เก็บไว้แค่ชื่อผู้เล่น
    return saved.playerNames ? { playerNames: saved.playerNames, playerCount: saved.playerCount } : {};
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

export const clearRound = () => {
  ROUND_KEYS.forEach(key => delete saved[key]);
  store();
};

export const useSavedState = <T>(key: string, initial: () => T) => {
  const [value, setValue] = useState<T>(() => (key in saved ? (saved[key] as T) : initial()));

  useEffect(() => {
    saved[key] = value;
    store();
  }, [key, value]);

  return [value, setValue] as const;
};
