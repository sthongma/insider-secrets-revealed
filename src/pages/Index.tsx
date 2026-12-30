import React, { useEffect, useState } from 'react';
import GameStart from '@/components/GameStart';
import PlayerSetup from '@/components/PlayerSetup';
import RoleReveal from '@/components/RoleReveal';
import GameTimer from '@/components/GameTimer';
import GameResult from '@/components/GameResult';
import { GameState, GamePhase, Scores } from '@/types';
import { markWordUsed } from '@/data/words';
import { clearRound, useSavedState } from '@/utils/savedGame';
import { Button } from '@/components/ui/button';
import ConfirmDialog from '@/components/ConfirmDialog';
import { addScores, DEFAULT_ROUNDS, initializeGame, MAX_PLAYERS } from '@/utils/gameLogic';

const Index = () => {
  const [gameState, setGameState] = useSavedState<GameState>('gameState', () => initializeGame());
  const [gamePhase, setGamePhase] = useSavedState<GamePhase>('gamePhase', () => 'start');
  const [playerCount, setPlayerCount] = useSavedState<number>('playerCount', () => 4);
  const [playerNames, setPlayerNames] = useSavedState<string[]>('playerNames', () => Array(MAX_PLAYERS).fill(''));
  const [scores, setScores] = useSavedState<Scores>('scores', () => ({}));
  const [totalRounds, setTotalRounds] = useSavedState<number>('totalRounds', () => DEFAULT_ROUNDS);
  const [roundsDone, setRoundsDone] = useSavedState<number>('roundsDone', () => 0);
  const [leaving, setLeaving] = useState<boolean>(false);
  const inRound = gamePhase === 'role-reveal' || gamePhase === 'game-play';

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
  };

  const handleAllRolesRevealed = () => {
    setGamePhase('game-play');
  };

  const handleTimeUp = () => {
    setGamePhase('result');
  };

  const handleWordGuessed = () => {
    setGameState({ ...gameState, wordGuessed: true });
    setGamePhase('result');
  };

  const handleNewMatch = () => {
    setScores({});
    setRoundsDone(0);
  };

  const handlePlayAgain = (round: Scores) => {
    if (roundsDone + 1 >= totalRounds) {
      handleNewMatch();
    } else {
      setScores(addScores(scores, round));
      setRoundsDone(roundsDone + 1);
    }
    setGamePhase('player-setup');
  };

  const handleLeave = () => {
    setLeaving(false);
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
            scores={scores}
            totalRounds={totalRounds}
            roundsDone={roundsDone}
            onTotalRoundsChange={setTotalRounds}
            onNewMatch={handleNewMatch}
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
      
      case 'result':
        return (
          <GameResult
            gameState={gameState}
            scores={scores}
            roundNo={roundsDone + 1}
            totalRounds={totalRounds}
            onPlayAgain={handlePlayAgain}
          />
        );
      
      default:
        return <GameStart onStartGame={handleStartGame} />;
    }
  };

  return (
    <div className="font-prompt min-h-screen bg-game-neutral flex flex-col">
      {inRound && (
        <div className="flex items-center justify-between px-4 pt-2">
          <span className="text-sm text-gray-500">ตาที่ {roundsDone + 1} จาก {totalRounds}</span>
          <Button variant="ghost" size="sm" className="text-gray-500" onClick={() => setLeaving(true)}>
            ออกจากเกมนี้
          </Button>
        </div>
      )}
      {renderGamePhase()}

      <ConfirmDialog
        open={leaving}
        title="ออกจากเกมนี้ไหม"
        description="เกมนี้จะไม่มีผลแพ้ชนะ แต่ชื่อผู้เล่นยังอยู่"
        cancelLabel="เล่นต่อ"
        confirmLabel="ออก"
        risky
        onCancel={() => setLeaving(false)}
        onConfirm={handleLeave}
      />
    </div>
  );
};

export default Index;
