import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GameState, ROLE_NAMES } from "@/types";
import { useTapGuard } from "@/hooks/use-tap-guard";
import { useSavedState } from "@/utils/savedGame";

interface GameResultProps {
  gameState: GameState;
  onPlayAgain: () => void;
}

const ROLE_COLORS = {
  master: 'text-game-primary',
  insider: 'text-game-accent',
  citizen: 'text-gray-600',
};

const GameResult: React.FC<GameResultProps> = ({ gameState, onPlayAgain }) => {
  const { players, secretWord, category, wordGuessed } = gameState;
  // ทุกคนรู้อยู่แล้วว่าใครเป็นผู้คุมเกม จึงเปิดไว้ตั้งแต่แรก
  const [revealedIds, setRevealedIds] = useSavedState<number[]>('revealedIds', () =>
    players.filter(p => p.role === 'master').map(p => p.id)
  );
  const canTap = useTapGuard('result');

  return (
    <div className="game-container">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-game-primary">
            {wordGuessed ? 'ใครคือคนใน?' : 'แพ้ทั้งวง!'}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="bg-game-neutral w-full rounded-lg p-4 text-center">
            <div className="text-sm mb-1">คำลับ: {category}</div>
            <h2 className="font-bold text-2xl">{secretWord}</h2>
          </div>

          <p className="text-center text-sm text-gray-500">
            {wordGuessed
              ? 'นับสามแล้วชี้พร้อมกัน จากนั้นกดชื่อคนที่ถูกชี้มากที่สุด'
              : 'หมดเวลาก่อนทายคำลับถูก กดชื่อเพื่อดูว่าใครเป็นอะไร'}
          </p>

          <div className="w-full space-y-2">
            {players.map(player => {
              const revealed = revealedIds.includes(player.id);
              return (
                <Button
                  key={player.id}
                  variant="outline"
                  className="player-btn justify-between w-full"
                  onClick={() => canTap() && !revealed && setRevealedIds([...revealedIds, player.id])}
                >
                  <span className="truncate">{player.name}</span>
                  <span className={revealed ? `font-bold ${ROLE_COLORS[player.role]}` : 'text-sm font-normal text-gray-500'}>
                    {revealed ? ROLE_NAMES[player.role] : 'กดเพื่อดู'}
                  </span>
                </Button>
              );
            })}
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
