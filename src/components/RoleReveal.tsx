
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Player, ROLE_NAMES } from "@/types";
import { useTapGuard } from "@/hooks/use-tap-guard";
import { useSavedState } from "@/utils/savedGame";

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
  const [currentPlayerIndex, setCurrentPlayerIndex] = useSavedState<number>('revealIndex', () => 0);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  
  const canTap = useTapGuard(`${currentPlayerIndex}-${isRevealed}`);

  const currentPlayer = players[currentPlayerIndex];
  const shouldShowWord = currentPlayer.role === 'master' || currentPlayer.role === 'insider';
  
  const handleReveal = () => {
    if (!canTap()) return;
    setIsRevealed(true);
  };
  
  const handleNext = () => {
    if (!canTap()) return;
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
          <CardTitle className="text-2xl font-bold text-game-primary">เปิดดูบทบาทของคุณ</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="bg-game-neutral w-full rounded-lg p-4 text-center">
            <h3 className="font-bold text-xl">{currentPlayer.name}</h3>
            <p className="text-sm text-gray-500 mt-1">
              {isRevealed ? "กดปุ่มด้านล่างเพื่อไปต่อ" : "กดปุ่มด้านล่างเพื่อดูข้อมูลของคุณ"}
            </p>
          </div>
          
          {isRevealed ? (
            <div className="role-card w-full animate-reveal">
              <div className="text-xl mb-4 text-center">
                คุณเป็น <span className="font-bold text-game-primary">
                  {ROLE_NAMES[currentPlayer.role]}
                </span>
              </div>

              {shouldShowWord && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg text-center">
                  <div className="text-sm text-gray-500 mb-2">คำลับของเกมคือ</div>
                  <div className="text-2xl font-bold text-game-primary">{secretWord}</div>
                </div>
              )}
              
              <Button 
                variant="default" 
                size="lg" 
                className="game-btn-primary w-full mt-6" 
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
              เปิดดูข้อมูล
            </Button>
          )}
          
          <div className="w-full mt-4 bg-gray-200 rounded-full h-2">
            <div 
              className="bg-game-primary h-2 rounded-full transition-all duration-300" 
              style={{ width: `${((currentPlayerIndex + 1) / players.length) * 100}%` }}
            />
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
