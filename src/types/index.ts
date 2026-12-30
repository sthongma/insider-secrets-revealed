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

// คะแนนรวมของแต่ละชื่อ
export type Scores = Record<string, number>;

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
