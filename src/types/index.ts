export type PlayerRole = 'master' | 'insider' | 'citizen';

export const ROLE_NAMES: Record<PlayerRole, string> = {
  master: 'ผู้คุมเกม',
  insider: 'คนใน',
  citizen: 'ชาวเมือง',
};

export interface Player {
  id: number;
  name: string;
  role: PlayerRole;
}

// คะแนนตามที่นั่ง (Player.id) ไม่ใช่ตามชื่อ เพราะแก้ชื่อกลางทางแล้วคะแนนต้องอยู่
export type Scores = Record<number, number>;

export type GamePhase = 
  | 'start' 
  | 'player-setup'
  | 'role-reveal' 
  | 'game-play' 
  | 'result';

export interface GameState {
  players: Player[];
  secretWord: string;
  category: string;
  currentPhase: GamePhase;
  currentPlayerId: number;
  timer: number;
  wordGuessed: boolean;
}
