
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Player } from "@/types";

interface RoleRevealProps {
  players: Player[];
  onAllRolesRevealed: () => void;
}

const RoleReveal: React.FC<RoleRevealProps> = ({ players, onAllRolesRevealed }) => {
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState<number>(0);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  
  const currentPlayer = players[currentPlayerIndex];
  
  const handleReveal = () => {
    setIsRevealed(true);
  };
  
  const handleNext = () => {
    setIsRevealed(false);
    
    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex(prevIndex => prevIndex + 1);
    } else {
      onAllRolesRevealed();
    }
  };
  
  const getRoleText = (role: string): string => {
    switch (role) {
      case 'master':
        return 'Master';
      case 'insider':
        return 'Insider';
      case 'citizen':
        return 'Citizen';
      default:
        return '';
    }
  };
  
  const getRoleDescription = (role: string): string => {
    switch (role) {
      case 'master':
        return 'คุณรู้คำลับและต้องให้คำใบ้เพื่อช่วยให้ทุกคนทายคำลับได้';
      case 'insider':
        return 'คุณรู้คำลับ แต่ต้องปิดบัง! พยายามให้ทุกคนทายถูกโดยไม่ถูกจับได้';
      case 'citizen':
        return 'คุณต้องทายคำลับและจับ Insider ให้ได้เพื่อชนะเกม';
      default:
        return '';
    }
  };
  
  return (
    <div className="game-container">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-game-primary">เปิดดูบทบาท</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="bg-game-neutral w-full rounded-lg p-4 text-center">
            <h3 className="font-bold text-xl">{currentPlayer.name}</h3>
            <p className="text-sm text-gray-500">กดปุ่มด้านล่างเพื่อเปิดดูบทบาทของคุณ</p>
          </div>
          
          {isRevealed ? (
            <div className="role-card w-full animate-reveal">
              <h2 className="text-3xl font-bold mb-2">
                {getRoleText(currentPlayer.role)}
              </h2>
              <p className="text-gray-600 mb-4">
                {getRoleDescription(currentPlayer.role)}
              </p>
              <Button 
                variant="default" 
                size="lg" 
                className="game-btn-primary w-full" 
                onClick={handleNext}
              >
                {currentPlayerIndex < players.length - 1 ? 'ต่อไป' : 'เริ่มเกม'}
              </Button>
            </div>
          ) : (
            <Button 
              variant="outline" 
              size="lg" 
              className="game-btn-outline w-full mt-4" 
              onClick={handleReveal}
            >
              เปิดดูบทบาท
            </Button>
          )}
          
          <div className="w-full mt-2 bg-gray-200 rounded-full h-2">
            <div 
              className="bg-game-primary h-2 rounded-full" 
              style={{ width: `${((currentPlayerIndex + 1) / players.length) * 100}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-500">
            ผู้เล่น {currentPlayerIndex + 1} จาก {players.length}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default RoleReveal;
