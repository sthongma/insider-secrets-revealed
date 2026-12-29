
import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GameState, ROLE_NAMES } from "@/types";
import { useTapGuard } from "@/hooks/use-tap-guard";

interface GameResultProps {
  gameState: GameState;
  onPlayAgain: () => void;
}

const GameResult: React.FC<GameResultProps> = ({ gameState, onPlayAgain }) => {
  const { players, secretWord, category, gameResult } = gameState;
  const canTap = useTapGuard('result');
  
  const master = players.find(p => p.role === 'master');
  const insider = players.find(p => p.role === 'insider');
  
  return (
    <div className="game-container">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-game-primary">ผลเกม</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="bg-game-neutral w-full rounded-lg p-4 text-center mb-2">
            <div className="text-sm mb-1">คำลับ: {category}</div>
            <h2 className="font-bold text-2xl">{secretWord}</h2>
          </div>
          
          <div className={`w-full rounded-lg p-4 text-center ${
            gameResult.winningTeam === 'citizens' ? 'bg-blue-100 text-game-primary' : 'bg-red-100 text-game-accent'
          }`}>
            <h3 className="font-bold text-xl mb-1">
              {gameResult.winningTeam === 'citizens' ? 'ชาวเมืองชนะ!' :
               gameResult.winningTeam === 'nobody' ? 'แพ้ทั้งวง!' : 'คนในชนะ!'}
            </h3>
            <p className="text-sm">
              {gameResult.winningTeam === 'nobody' ? 'หมดเวลาก่อนทายคำลับถูก' :
               gameResult.winningTeam === 'citizens'
                ? 'จับคนในได้สำเร็จ!' 
                : 'จับคนในไม่ได้!'}
            </p>
          </div>
          
          <div className="w-full space-y-2 mt-2">
            <div className="bg-blue-50 p-3 rounded-lg">
              <h4 className="font-medium">บทบาทของทุกคน</h4>
              <ul className="mt-2 space-y-1">
                {players.map(player => (
                  <li key={player.id} className="flex justify-between items-center">
                    <span>{player.name}</span>
                    <span className={`font-medium ${
                      player.role === 'insider' ? 'text-game-accent' : 
                      player.role === 'master' ? 'text-game-primary' : 'text-gray-600'
                    }`}>
                      {ROLE_NAMES[player.role]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          <Button 
            variant="default" 
            size="lg" 
            className="game-btn-primary w-full mt-4" 
            onClick={() => canTap() && onPlayAgain()}
          >
            เล่นอีกครั้ง
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default GameResult;
