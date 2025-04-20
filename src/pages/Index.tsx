
import React, { useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import GameStart from '@/components/GameStart';
import PlayerSetup from '@/components/PlayerSetup';
import RoleReveal from '@/components/RoleReveal';
import SecretWord from '@/components/SecretWord';
import GameTimer from '@/components/GameTimer';
import VotingPhase from '@/components/VotingPhase';
import GameResult from '@/components/GameResult';
import { GameState, GamePhase } from '@/types';
import { initializeGame, determineWinner } from '@/utils/gameLogic';

const Index = () => {
  const { toast } = useToast();
  const [gameState, setGameState] = useState<GameState>(initializeGame());
  const [gamePhase, setGamePhase] = useState<GamePhase>('start');

  // เริ่มเกม (จากหน้าแรกไปหน้าตั้งค่าผู้เล่น)
  const handleStartGame = () => {
    setGamePhase('player-setup');
  };

  // เริ่มเกมจากการตั้งค่าผู้เล่น
  const handlePlayerSetup = (playerCount: number, playerNames: string[]) => {
    const newGameState = initializeGame(playerCount, playerNames);
    setGameState(newGameState);
    setGamePhase('role-reveal');
    
    toast({
      title: "เริ่มเกม",
      description: `เกมเริ่มต้นด้วยผู้เล่น ${playerCount} คน`,
    });
  };

  // หลังจากเปิดเผยบทบาททุกคนแล้ว
  const handleAllRolesRevealed = () => {
    setGamePhase('secret-word');
    
    toast({
      title: "เปิดเผยบทบาทเสร็จสิ้น",
      description: "ต่อไปเป็นการเปิดเผยคำลับสำหรับ Master และ Insider",
    });
  };

  // หลังจากทุกคนได้ดูคำลับแล้ว
  const handleSecretWordRevealed = () => {
    setGamePhase('game-play');
    
    toast({
      title: "เริ่มเกม",
      description: "Master ให้คำใบ้และทุกคนช่วยกันทายคำลับ",
    });
  };

  // เมื่อเวลาหมด
  const handleTimeUp = () => {
    setGamePhase('voting');
    
    toast({
      title: "หมดเวลา!",
      description: "เริ่มโหวตหาผู้ต้องสงสัย",
      variant: "destructive"
    });
  };

  // เมื่อมีคนทายคำลับถูก
  const handleWordGuessed = () => {
    setGamePhase('voting');
    
    toast({
      title: "ทายคำถูกแล้ว!",
      description: "เริ่มโหวตหาผู้ต้องสงสัย",
    });
  };

  // เมื่อทุกคนโหวตเสร็จ
  const handleVotingComplete = (votes: Record<number, number>) => {
    const newGameState = { ...gameState, votes };
    determineWinner(newGameState);
    
    setGameState(newGameState);
    setGamePhase('result');
    
    toast({
      title: "การโหวตเสร็จสิ้น",
      description: "กำลังประมวลผลผู้ชนะ...",
    });
  };

  // เล่นเกมใหม่
  const handlePlayAgain = () => {
    setGamePhase('start');
    toast({
      title: "เริ่มเกมใหม่",
      description: "กลับไปที่หน้าเริ่มเกม",
    });
  };

  // กลับไปหน้าแรก
  const handleBackToStart = () => {
    setGamePhase('start');
  };

  // เลือกแสดงคอมโพเนนต์ตามเฟสของเกม
  const renderGamePhase = () => {
    switch (gamePhase) {
      case 'start':
        return <GameStart onStartGame={handleStartGame} />;
      
      case 'player-setup':
        return <PlayerSetup onStartGame={handlePlayerSetup} onBack={handleBackToStart} />;
      
      case 'role-reveal':
        return <RoleReveal players={gameState.players} onAllRolesRevealed={handleAllRolesRevealed} />;
      
      case 'secret-word':
        return (
          <SecretWord 
            players={gameState.players} 
            secretWord={gameState.secretWord}
            category={gameState.category}
            onContinue={handleSecretWordRevealed} 
          />
        );
      
      case 'game-play':
        return (
          <GameTimer 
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
