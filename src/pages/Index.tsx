import React, { useEffect, useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import GameStart from '@/components/GameStart';
import PlayerSetup from '@/components/PlayerSetup';
import RoleReveal from '@/components/RoleReveal';
import GameTimer from '@/components/GameTimer';
import VotingPhase from '@/components/VotingPhase';
import GameResult from '@/components/GameResult';
import { GameState, GamePhase } from '@/types';
import { markWordUsed } from '@/data/words';
import { clearRound, useSavedState } from '@/utils/savedGame';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { initializeGame, decideResult, MAX_PLAYERS } from '@/utils/gameLogic';

const Index = () => {
  const { toast } = useToast();
  const [gameState, setGameState] = useSavedState<GameState>('gameState', () => initializeGame());
  const [gamePhase, setGamePhase] = useSavedState<GamePhase>('gamePhase', () => 'start');
  const [playerCount, setPlayerCount] = useSavedState<number>('playerCount', () => 4);
  const [playerNames, setPlayerNames] = useSavedState<string[]>('playerNames', () => Array(MAX_PLAYERS).fill(''));
  const [leaving, setLeaving] = useState<boolean>(false);
  const inRound = gamePhase === 'role-reveal' || gamePhase === 'game-play' || gamePhase === 'voting';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [gamePhase]);

  const handleStartGame = () => {
    setGamePhase('player-setup');
  };

  const handlePlayerSetup = (playerCount: number, playerNames: string[], masterIndex?: number) => {
    const newGameState = initializeGame(playerCount, playerNames, masterIndex);
    markWordUsed(newGameState.secretWord);
    clearRound();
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
    <div className="font-prompt min-h-screen bg-game-neutral flex flex-col">
      {inRound && (
        <div className="flex justify-end px-4 pt-2">
          <Button variant="ghost" size="sm" className="text-gray-500" onClick={() => setLeaving(true)}>
            ออกจากเกมนี้
          </Button>
        </div>
      )}
      {renderGamePhase()}

      <AlertDialog open={leaving} onOpenChange={setLeaving}>
        <AlertDialogContent className="font-prompt max-w-[90vw] sm:max-w-md rounded-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>ออกจากเกมนี้ไหม</AlertDialogTitle>
            <AlertDialogDescription>เกมนี้จะไม่มีผลแพ้ชนะ แต่ชื่อผู้เล่นยังอยู่</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel>เล่นต่อ</AlertDialogCancel>
            <AlertDialogAction onClick={() => setGamePhase('player-setup')}>ออก</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Index;
