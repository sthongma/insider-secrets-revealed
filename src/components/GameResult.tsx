import React, { useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SuspectCard from "@/components/SuspectCard";
import { GameState } from "@/types";
import { useTapGuard } from "@/hooks/use-tap-guard";
import { useSavedState } from "@/utils/savedGame";

interface GameResultProps {
  gameState: GameState;
  onPlayAgain: () => void;
}

const GameResult: React.FC<GameResultProps> = ({ gameState, onPlayAgain }) => {
  const { players, secretWord, category, wordGuessed } = gameState;
  const [openedIds, setOpenedIds] = useSavedState<number[]>('openedIds', () => []);
  // คนที่วงชี้ ใช้ตัดสินแพ้ชนะ เปิดการ์ดคนอื่นก่อนได้
  const [pinnedId, setPinnedId] = useSavedState<number | null>('pinnedId', () => null);
  const canTap = useTapGuard('result');

  const master = players.find(p => p.role === 'master');
  const insider = players.find(p => p.role === 'insider');
  // ทุกคนรู้อยู่แล้วว่าใครเป็นผู้คุมเกม จึงไม่มีการ์ด
  const suspects = players.filter(p => p.role !== 'master');
  const insiderShown = openedIds.includes(insider.id);
  const decided = insiderShown || openedIds.includes(pinnedId);

  const [title, line1, line2] =
    !wordGuessed ? ['แพ้ทั้งวง!', 'หมดเวลาก่อนทายคำลับถูก', 'แตะการ์ดเพื่อดูบทบาท'] :
    !decided ? ['ใครคือคนใน?', 'นับสามแล้วชี้ ปักหมุดคนที่โดนชี้มากสุด', 'แล้วแตะเปิดการ์ดใครก่อนก็ได้'] :
    pinnedId === null ? [`คนในคือ ${insider.name}`, 'เปิดเจอคนในแล้ว', 'แตะการ์ดที่เหลือเพื่อดูต่อได้'] :
    pinnedId === insider.id ? ['ชาวเมืองชนะ!', 'ปักหมุดถูกคน', 'แตะการ์ดที่เหลือเพื่อดูต่อได้'] :
    ['คนในชนะ!', 'ปักหมุดผิดคน', 'แตะการ์ดที่เหลือเพื่อดูต่อได้'];
  const citizensLost = !wordGuessed || (decided && pinnedId !== null && pinnedId !== insider.id);

  const handlePin = (id: number) => setPinnedId(pinnedId === id ? null : id);
  const handleOpened = useCallback((id: number) => setOpenedIds(ids => [...ids, id]), [setOpenedIds]);

  return (
    <div className="game-container">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className={`text-2xl font-bold [overflow-wrap:anywhere] ${citizensLost ? 'text-game-accent' : 'text-game-primary'}`}>
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="text-center font-medium">
            <p>{line1}</p>
            <p>{line2}</p>
          </div>

          <div className="w-full flex flex-wrap justify-center gap-3">
            {suspects.map(player => (
              <SuspectCard
                key={player.id}
                player={player}
                large={suspects.length <= 4}
                opened={openedIds.includes(player.id)}
                pinned={player.id === pinnedId}
                onPin={wordGuessed && !decided ? handlePin : undefined}
                onOpened={handleOpened}
              />
            ))}
          </div>

          <div className="bg-game-neutral w-full rounded-lg p-3 text-center text-sm">
            <p>คำลับ: <span className="font-bold text-base">{secretWord}</span> ({category})</p>
            <p>ผู้คุมเกม: <span className="font-bold text-base [overflow-wrap:anywhere]">{master.name}</span></p>
          </div>

          <Button
            variant={insiderShown ? "default" : "outline"}
            size="lg"
            className="w-full"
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
