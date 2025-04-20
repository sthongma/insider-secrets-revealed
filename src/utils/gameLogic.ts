import { Player, PlayerRole, GameState } from '../types';
import { getRandomWord } from '../data/words';

export const DEFAULT_TIMER = 300; // 5 minutes in seconds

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

export const createPlayers = (playerCount: number, playerNames: string[], masterIndex?: number): Player[] => {
  const roles = assignRoles(playerCount, masterIndex);
  
  return Array.from({ length: playerCount }, (_, i) => ({
    id: i,
    name: playerNames[i] || `ผู้เล่น ${i + 1}`,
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
      insiderCaught: false,
      winningTeam: ''
    }
  };
};

export const determineWinner = (gameState: GameState): void => {
  // นับคะแนนโหวต
  const voteCounts: Record<number, number> = {};
  Object.values(gameState.votes).forEach(votedId => {
    voteCounts[votedId] = (voteCounts[votedId] || 0) + 1;
  });
  
  // หาผู้เล่นที่ถูกโหวตมากที่สุด
  let maxVotes = 0;
  let mostVotedPlayerId = -1;
  
  Object.entries(voteCounts).forEach(([playerId, count]) => {
    if (count > maxVotes) {
      maxVotes = count;
      mostVotedPlayerId = parseInt(playerId);
    }
  });
  
  // หา Insider
  const insider = gameState.players.find(player => player.role === 'insider');
  
  if (!insider) {
    return; // ไม่พบ Insider (ไม่ควรเกิดขึ้น)
  }
  
  // ตรวจสอบว่า Insider ถูกจับได้หรือไม่
  const insiderCaught = mostVotedPlayerId === insider.id;
  
  gameState.gameResult.insiderCaught = insiderCaught;
  
  // กำหนดทีมที่ชนะ
  // กติกา: ถ้าจับ Insider ได้ และทายคำได้ -> Citizens ชนะ
  // ถ้าจับ Insider ไม่ได้ -> Insider ชนะ
  gameState.gameResult.winningTeam = insiderCaught ? 'citizens' : 'insider';
};
