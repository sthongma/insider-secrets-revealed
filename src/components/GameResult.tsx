import React, { useCallback, useState } from 'react';
import { Eye } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SuspectCard from "@/components/SuspectCard";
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
  // คนที่กำลังเปิดการ์ดอยู่ (null = หน้ารายชื่อ)
  const [suspectId, setSuspectId] = useSavedState<number | null>('suspectId', () => null);
  const [opening, setOpening] = useState<boolean>(false);
  const suspect = players.find(p => p.id === suspectId);
  const insiderShown = players.some(p => p.role === 'insider' && revealedIds.includes(p.id));
  // คนแรกที่กดเปิดคือคนที่วงชี้ ใช้ตัดสินแพ้ชนะ
  const accused = revealedIds.map(id => players.find(p => p.id === id)).find(p => p?.role !== 'master');
  const caught = accused?.role === 'insider';

  const title = !wordGuessed ? 'แพ้ทั้งวง!' : !accused ? (suspect ? 'ใช่คนในไหม?' : 'ใครคือคนใน?') : caught ? 'ชาวเมืองชนะ!' : 'คนในชนะ!';
  const [line1, line2] = !wordGuessed ? ['หมดเวลาก่อนทายคำลับถูก', 'กดชื่อเพื่อดูบทบาท'] :
    !accused ? ['นับสามแล้วชี้พร้อมกัน', 'กดชื่อคนที่ถูกชี้มากที่สุด'] :
    [caught ? 'จับคนในได้แล้ว' : 'จับผิดคน', 'กดชื่ออื่นเพื่อดูบทบาทที่เหลือได้'];
  const canTap = useTapGuard(`${suspectId}-${accused?.id}`);

  const reveal = useCallback((id: number) => {
    setOpening(false);
    setRevealedIds(ids => ids.includes(id) ? ids : [...ids, id]);
  }, [setRevealedIds]);

  const handleName = (id: number) => {
    if (!canTap() || revealedIds.includes(id)) return;
    // คนแรกที่วงชี้ต้องลุ้นเปิดการ์ด ที่เหลือรู้ผลแล้วจึงเปิดในรายชื่อเลย
    if (wordGuessed && !accused) setSuspectId(id);
    else reveal(id);
  };

  return (
    <div className="game-container">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className={`text-2xl font-bold ${!wordGuessed || (accused && !caught) ? 'text-game-accent' : 'text-game-primary'}`}>
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          {suspect ? (
            <>
              <SuspectCard
                player={suspect}
                opened={accused?.id === suspect.id}
                canTap={canTap}
                onOpening={() => setOpening(true)}
                onOpened={reveal}
              />
              <p className="text-center font-medium">{accused ? line1 : opening ? 'ลุ้น...' : 'แตะการ์ดเพื่อเปิด'}</p>
              <Button
                variant="outline"
                size="lg"
                className="w-full"
                disabled={opening}
                onClick={() => canTap() && setSuspectId(null)}
              >
                {accused ? 'ดูบทบาทคนที่เหลือ' : 'เปลี่ยนคน'}
              </Button>
              {accused && (
                <Button size="lg" className="w-full" onClick={() => canTap() && onPlayAgain()}>
                  เล่นอีกครั้ง
                </Button>
              )}
            </>
          ) : (
            <>
              <div className="bg-game-neutral w-full rounded-lg p-4 text-center">
                <div className="text-sm mb-1">คำลับ: {category}</div>
                <h2 className="font-bold text-2xl">{secretWord}</h2>
              </div>

              <div className="text-center font-medium">
                <p>{line1}</p>
                <p>{line2}</p>
              </div>

              <div className="w-full space-y-2">
                {players.map(player => {
                  const revealed = revealedIds.includes(player.id);
                  return (
                    <Button
                      key={player.id}
                      variant="outline"
                      className={`player-btn h-auto py-3 text-lg justify-between gap-3 whitespace-normal ${revealed ? REVEALED_STYLES[player.role] : ''}`}
                      onClick={() => handleName(player.id)}
                    >
                      <span className="min-w-0 text-left [overflow-wrap:anywhere]">{player.name}</span>
                      <span className={`shrink-0 ${revealed ? 'font-bold' : 'text-gray-500'}`}>
                        {revealed ? ROLE_NAMES[player.role] : <><Eye aria-hidden /><span className="sr-only">กดเพื่อดู</span></>}
                      </span>
                    </Button>
                  );
                })}
              </div>

              <Button
                variant={insiderShown ? "default" : "outline"}
                size="lg"
                className="w-full mt-4"
                onClick={() => canTap() && onPlayAgain()}
              >
                เล่นอีกครั้ง
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GameResult;
