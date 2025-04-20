
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Player } from "@/types";

interface RoleRevealProps {
  players: Player[];
  secretWord: string;
  category: string;
  onAllRolesRevealed: () => void;
}

const RoleReveal: React.FC<RoleRevealProps> = ({ 
  players, 
  secretWord,
  category,
  onAllRolesRevealed 
}) => {
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState<number>(0);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  
  const currentPlayer = players[currentPlayerIndex];
  const shouldShowWord = currentPlayer.role === 'master' || currentPlayer.role === 'insider';
  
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

  return (
    <div className="game-container">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-game-primary">เปิดดูบทบาทและคำลับ</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="bg-game-neutral w-full rounded-lg p-4 text-center">
            <h3 className="font-bold text-xl">{currentPlayer.name}</h3>
            <p className="text-sm text-gray-500 mt-1">
              {isRevealed ? "กดปุ่มด้านล่างเพื่อไปต่อ" : "กดปุ่มด้านล่างเพื่อดูบทบาทของคุณ"}
            </p>
          </div>
          
          {isRevealed ? (
            <div className="role-card w-full animate-reveal">
              <div className="text-xl mb-4">
                คุณเป็น <span className="font-bold">{currentPlayer.role === 'master' ? 'Master' : 
                  currentPlayer.role === 'insider' ? 'Insider' : 'Citizen'}</span>
              </div>

              {shouldShowWord && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <div className="text-sm text-gray-500 mb-2">หมวดหมู่: {category}</div>
                  <div className="text-2xl font-bold text-game-primary">{secretWord}</div>
                </div>
              )}
              
              <Button 
                variant="default" 
                size="lg" 
                className="game-btn-primary w-full mt-4" 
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
