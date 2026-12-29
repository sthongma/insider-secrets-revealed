import { Player, PlayerRole, GameState } from '../types';
import { getRandomWord } from '../data/words';

export const DEFAULT_TIMER = 300; // 5 minutes in seconds
export const MAX_PLAYERS = 15;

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

// ชื่อซ้ำกันแยกไม่ออกตอนโหวต จึงเติมเลขให้ เช่น "บอย (2)"
const uniqueNames = (playerCount: number, playerNames: string[]): string[] => {
  const names: string[] = [];
  for (let i = 0; i < playerCount; i++) {
    const base = playerNames[i]?.trim() || `ผู้เล่น ${i + 1}`;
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
    votes: {},
    gameResult: {
      wordGuessed: false,
      insiderCaught: false,
      winningTeam: ''
    }
  };
};

// กติกา: ทายคำไม่ทัน -> แพ้ทั้งวง · จับคนในได้ -> ชาวเมืองชนะ
// จับผิดคน หรือคะแนนสูงสุดเท่ากัน -> คนในชนะ
export const decideResult = (
  players: Player[],
  wordGuessed: boolean,
  votes: Record<number, number>
): GameState['gameResult'] => {
  if (!wordGuessed) {
    return { wordGuessed, insiderCaught: false, winningTeam: 'nobody' };
  }

  const voteCounts: Record<number, number> = {};
  Object.values(votes).forEach(votedId => {
    voteCounts[votedId] = (voteCounts[votedId] || 0) + 1;
  });

  const maxVotes = Math.max(0, ...Object.values(voteCounts));
  const mostVoted = players.filter(player => maxVotes > 0 && voteCounts[player.id] === maxVotes);
  const insiderCaught = mostVoted.length === 1 && mostVoted[0].role === 'insider';

  return { wordGuessed, insiderCaught, winningTeam: insiderCaught ? 'citizens' : 'insider' };
};
