import React, { useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import GameStart from '@/components/GameStart';
import PlayerSetup from '@/components/PlayerSetup';
import RoleReveal from '@/components/RoleReveal';
import GameTimer from '@/components/GameTimer';
import VotingPhase from '@/components/VotingPhase';
import GameResult from '@/components/GameResult';
import { GameState, GamePhase } from '@/types';
import { markWordUsed } from '@/data/words';
import { initializeGame, decideResult, MAX_PLAYERS } from '@/utils/gameLogic';

const Index = () => {
  const { toast } = useToast();
  const [gameState, setGameState] = useState<GameState>(() => initializeGame());
  const [gamePhase, setGamePhase] = useState<GamePhase>('start');
  const [playerCount, setPlayerCount] = useState<number>(4);
  const [playerNames, setPlayerNames] = useState<string[]>(Array(MAX_PLAYERS).fill(''));

  const handleStartGame = () => {
    setGamePhase('player-setup');
  };

  const handlePlayerSetup = (playerCount: number, playerNames: string[], masterIndex?: number) => {
    const newGameState = initializeGame(playerCount, playerNames, masterIndex);
    markWordUsed(newGameState.secretWord);
    setGameState(newGameState);
    setGamePhase('role-reveal');
    
    toast({
      title: "เริ่มเกม",
      description: `เกมเริ่มต้นด้วยผู้เล่น ${playerCount} คน`,
    });
  };

  const handleAllRolesRevealed = () => {
    setGamePhase('game-play');
    
    toast({
      title: "เปิดเผยบทบาทเสร็จสิ้น",
      description: "ถามผู้คุมเกมได้เฉพาะคำถามที่ตอบว่า ใช่ / ไม่ใช่ / ไม่รู้",
    });
  };

  const handleTimeUp = () => {
    setGameState({ ...gameState, gameResult: decideResult(gameState.players, false, {}) });
    setGamePhase('result');

    toast({
      title: "หมดเวลา!",
      description: "ทายคำไม่ทัน แพ้ทั้งวง",
      variant: "destructive"
    });
  };

  const handleWordGuessed = () => {
    setGamePhase('voting');
    
    toast({
      title: "ทายคำถูกแล้ว!",
      description: "เริ่มโหวตหาผู้ต้องสงสัย",
    });
  };

  const handleVotingComplete = (votes: Record<number, number>) => {
    setGameState({ ...gameState, votes, gameResult: decideResult(gameState.players, true, votes) });
    setGamePhase('result');
    
    toast({
      title: "การโหวตเสร็จสิ้น",
      description: "กำลังประมวลผลผู้ชนะ...",
    });
  };

  const handlePlayAgain = () => {
    setGamePhase('player-setup');
  };

  const handleBackToStart = () => {
    setGamePhase('start');
  };

  const renderGamePhase = () => {
    switch (gamePhase) {
      case 'start':
        return <GameStart onStartGame={handleStartGame} />;
      
      case 'player-setup':
        return (
          <PlayerSetup
            playerCount={playerCount}
            playerNames={playerNames}
            onPlayerCountChange={setPlayerCount}
            onPlayerNamesChange={setPlayerNames}
            onStartGame={handlePlayerSetup}
            onBack={handleBackToStart}
          />
        );
      
      case 'role-reveal':
        return (
          <RoleReveal 
            players={gameState.players} 
            secretWord={gameState.secretWord}
            category={gameState.category}
            onAllRolesRevealed={handleAllRolesRevealed} 
          />
        );
      
      case 'game-play':
        return (
          <GameTimer 
            masterName={gameState.players.find(p => p.role === 'master')?.name ?? ''}
            category={gameState.category}
            onTimeUp={handleTimeUp} 
            onWordGuessed={handleWordGuessed} 
          />
        );
      
      case 'voting':
        return <VotingPhase players={gameState.players} onVotingComplete={handleVotingComplete} />;
      
      case 'result':
        return <GameResult gameState={gameState} onPlayAgain={handlePlayAgain} />;
      
      default:
        return <GameStart onStartGame={handleStartGame} />;
    }
  };

  return (
    <div className="font-prompt min-h-screen bg-game-neutral">
      {renderGamePhase()}
    </div>
  );
};

export default Index;
