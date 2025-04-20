
export type PlayerRole = 'master' | 'insider' | 'citizen';

export interface Player {
  id: number;
  name: string;
  role: PlayerRole;
}

export type GamePhase = 
  | 'start' 
  | 'player-setup'
  | 'role-reveal' 
  | 'secret-word' 
  | 'game-play' 
  | 'voting' 
  | 'result';

export interface GameState {
  players: Player[];
  secretWord: string;
  category: string;
  currentPhase: GamePhase;
  currentPlayerId: number;
  timer: number;
  votes: Record<number, number>; // playerId -> votedForPlayerId
  gameResult: {
    insiderCaught: boolean;
    winningTeam: 'citizens' | 'insider' | '';
  };
}
