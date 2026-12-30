import { Player, PlayerRole, GameState, Scores } from '../types';
import { getRandomWord } from '../data/words';

export const DEFAULT_TIMER = 300; // 5 minutes in seconds
export const MAX_PLAYERS = 15;
export const DEFAULT_ROUNDS = 5;
export const MAX_ROUNDS = 20;

export const assignRoles = (playerCount: number, masterIndex?: number): PlayerRole[] => {
  // สร้างอาร์เรย์บทบาทโดยเริ่มจากพลเมืองทั้งหมด
  const roles: PlayerRole[] = Array(playerCount).fill('citizen');
  
  // กำหนด Master
  const finalMasterIndex = masterIndex !== undefined ? masterIndex : 0;
  roles[finalMasterIndex] = 'master';
  
  // กำหนด Insider (สุ่ม 1 คนจากที่เหลือที่ไม่ใช่ Master)
  let insiderIndex: number;
  do {
    insiderIndex = Math.floor(Math.random() * playerCount);
  } while (insiderIndex === finalMasterIndex);
  
  roles[insiderIndex] = 'insider';
  
  // ถ้าไม่ได้เลือก Master ไว้ ให้สลับตำแหน่ง
  return masterIndex !== undefined ? roles : shuffleArray(roles);
};

export const shuffleArray = <T>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export const playerLabel = (name: string | undefined, index: number): string =>
  name?.trim() || `ผู้เล่น ${index + 1}`;

// ชื่อซ้ำกันแยกไม่ออกตอนจับคนใน จึงเติมเลขให้ เช่น "บอย (2)"
export const uniqueNames = (playerCount: number, playerNames: string[]): string[] => {
  const names: string[] = [];
  for (let i = 0; i < playerCount; i++) {
    const base = playerLabel(playerNames[i], i);
    let name = base;
    for (let n = 2; names.includes(name); n++) name = `${base} (${n})`;
    names.push(name);
  }
  return names;
};

export const createPlayers = (playerCount: number, playerNames: string[], masterIndex?: number): Player[] => {
  const roles = assignRoles(playerCount, masterIndex);
  const names = uniqueNames(playerCount, playerNames);
  
  return Array.from({ length: playerCount }, (_, i) => ({
    id: i,
    name: names[i],
    role: roles[i]
  }));
};

export const initializeGame = (
  playerCount: number = 4, 
  playerNames: string[] = [], 
  masterIndex?: number
): GameState => {
  const { word, category } = getRandomWord();
  
  return {
    players: createPlayers(playerCount, playerNames, masterIndex),
    secretWord: word,
    category: category,
    currentPhase: 'start',
    currentPlayerId: -1,
    timer: DEFAULT_TIMER,
    wordGuessed: false
  };
};

// คนในสู้คนเดียวจึงได้ 2 · ชาวเมืองชนะได้คนละ 1 รวมผู้คุมเกม · ไม่มีผลแพ้ชนะ ไม่มีคะแนน
export const roundScores = (players: Player[], winner: 'citizens' | 'insider' | null): Scores =>
  Object.fromEntries(players.map(({ name, role }) => {
    const won = winner === (role === 'insider' ? 'insider' : 'citizens');
    return [name, !won ? 0 : role === 'insider' ? 2 : 1];
  }));

export const addScores = (total: Scores, round: Scores): Scores =>
  Object.entries(round).reduce((sum, [name, points]) => ({ ...sum, [name]: (sum[name] ?? 0) + points }), total);
