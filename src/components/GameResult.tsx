import React from 'react';
import { Eye } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GameState, ROLE_NAMES } from "@/types";
import { useTapGuard } from "@/hooks/use-tap-guard";
import { useSavedState } from "@/utils/savedGame";

interface GameResultProps {
  gameState: GameState;
  onPlayAgain: () => void;
}

// แถวที่เปิดแล้วเป็นพื้นเรียบ ให้ต่างจากแถวที่ยังกดได้ และคนในเด่นที่สุด
const REVEALED_STYLES = {
  master: 'bg-game-neutral border-transparent text-game-primary',
  insider: 'bg-game-accent border-transparent text-white hover:bg-game-accent hover:text-white',
  citizen: 'bg-game-neutral border-transparent text-gray-600',
};

const GameResult: React.FC<GameResultProps> = ({ gameState, onPlayAgain }) => {
  const { players, secretWord, category, wordGuessed } = gameState;
  // ทุกคนรู้อยู่แล้วว่าใครเป็นผู้คุมเกม จึงเปิดไว้ตั้งแต่แรก
  const [revealedIds, setRevealedIds] = useSavedState<number[]>('revealedIds', () =>
    players.filter(p => p.role === 'master').map(p => p.id)
  );
  const caught = players.find(p => p.role === 'insider' && revealedIds.includes(p.id));
  const canTap = useTapGuard('result');

  return (
    <div className="game-container">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className={`text-2xl font-bold break-words ${caught || !wordGuessed ? 'text-game-accent' : 'text-game-primary'}`}>
            {!wordGuessed ? 'แพ้ทั้งวง!' : caught ? `คนในคือ ${caught.name}` : 'ใครคือคนใน?'}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="bg-game-neutral w-full rounded-lg p-4 text-center">
            <div className="text-sm mb-1">คำลับ: {category}</div>
            <h2 className="font-bold text-2xl">{secretWord}</h2>
          </div>

          <div className="text-center font-medium">
            <p>{wordGuessed ? 'นับสามแล้วชี้พร้อมกัน' : 'หมดเวลาก่อนทายคำลับถูก'}</p>
            <p>{wordGuessed ? 'กดชื่อคนที่ถูกชี้มากที่สุด' : 'กดชื่อเพื่อดูบทบาท'}</p>
          </div>

          <div className="w-full space-y-2">
            {players.map(player => {
              const revealed = revealedIds.includes(player.id);
              return (
                <Button
                  key={player.id}
                  variant="outline"
                  className={`player-btn h-auto py-3 text-lg justify-between gap-3 ${revealed ? REVEALED_STYLES[player.role] : ''}`}
                  onClick={() => canTap() && !revealed && setRevealedIds([...revealedIds, player.id])}
                >
                  <span className="truncate">{player.name}</span>
                  <span className={revealed ? 'font-bold' : 'text-gray-500'}>
                    {revealed ? ROLE_NAMES[player.role] : <><Eye aria-hidden /><span className="sr-only">กดเพื่อดู</span></>}
                  </span>
                </Button>
              );
            })}
          </div>

          <Button
            variant={caught ? "default" : "outline"}
            size="lg"
            className="w-full mt-4"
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
