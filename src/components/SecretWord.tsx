
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Player } from "@/types";

interface SecretWordProps {
  players: Player[];
  secretWord: string;
  category: string;
  onContinue: () => void;
}

const SecretWord: React.FC<SecretWordProps> = ({ players, secretWord, category, onContinue }) => {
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
      onContinue();
    }
  };
  
  const shouldShowWord = currentPlayer.role === 'master' || currentPlayer.role === 'insider';
  
  return (
    <div className="game-container">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-game-primary">คำลับของเกม</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="bg-game-neutral w-full rounded-lg p-4 text-center">
            <h3 className="font-bold text-xl">{currentPlayer.name}</h3>
            <p className="text-sm text-gray-500 mt-1">
              {shouldShowWord 
                ? "กดปุ่มด้านล่างเพื่อดูคำลับ"
                : "คุณเป็น Citizen คุณไม่สามารถดูคำลับได้"}
            </p>
          </div>
          
          {isRevealed ? (
            <div className="role-card w-full animate-reveal">
              {shouldShowWord ? (
                <>
                  <div className="mb-2 text-sm text-gray-500">หมวดหมู่: {category}</div>
                  <div className="text-3xl font-bold mb-4 text-game-primary">{secretWord}</div>
                </>
              ) : (
                <div className="text-xl mb-4">
                  คุณเป็น <span className="font-bold">Citizen</span> <br />
                  ช่วยทายคำลับและจับ Insider ให้ได้!
                </div>
              )}
              
              <Button 
                variant="default" 
                size="lg" 
                className="game-btn-primary w-full" 
                onClick={handleNext}
              >
                {currentPlayerIndex < players.length - 1 ? 'ต่อไป' : 'เริ่มทายคำ'}
              </Button>
            </div>
          ) : (
            <Button 
              variant="outline" 
              size="lg" 
              className={shouldShowWord ? "game-btn-outline w-full mt-4" : "game-btn-secondary w-full mt-4"}
              onClick={handleReveal}
            >
              {shouldShowWord ? "ดูคำลับ" : "รับทราบ"}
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

export default SecretWord;
