import React, { useCallback, useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ConfirmDialog from "@/components/ConfirmDialog";
import SuspectCard from "@/components/SuspectCard";
import { GameState, Scores } from "@/types";
import { addScores, roundScores } from "@/utils/gameLogic";
import { useTapGuard } from "@/hooks/use-tap-guard";
import { useSavedState } from "@/utils/savedGame";

interface GameResultProps {
  gameState: GameState;
  scores: Scores;
  roundNo: number;
  totalRounds: number;
  onPlayAgain: (round: Scores) => void;
}

const GameResult: React.FC<GameResultProps> = ({ gameState, scores, roundNo, totalRounds, onPlayAgain }) => {
  const { players, secretWord, category, wordGuessed } = gameState;
  const [openedIds, setOpenedIds] = useSavedState<number[]>('openedIds', () => []);
  // คนที่วงชี้ ต้องเลือกก่อนเปิดการ์ด และใช้ตัดสินแพ้ชนะ
  const [pinnedId, setPinnedId] = useSavedState<number | null>('pinnedId', () => null);
  const [skipping, setSkipping] = useState<boolean>(false);
  const canTap = useTapGuard(skipping);

  const master = players.find(p => p.role === 'master');
  const insider = players.find(p => p.role === 'insider');
  // ทุกคนรู้อยู่แล้วว่าใครเป็นผู้คุมเกม จึงไม่มีการ์ด
  const suspects = players.filter(p => p.role !== 'master');
  const insiderShown = openedIds.includes(insider.id);
  const decided = insiderShown || openedIds.includes(pinnedId);
  const picking = wordGuessed && pinnedId === null;
  const pinned = players.find(p => p.id === pinnedId);
  const caught = pinnedId === insider.id;

  const [title, line1, line2] =
    !wordGuessed ? ['แพ้ทั้งวง!', 'หมดเวลาก่อนทายคำลับถูก', insiderShown ? `คนในคือ ${insider.name}` : 'แตะการ์ดเพื่อดูบทบาท'] :
    picking ? ['ใครคือคนใน?', 'นับสามแล้วชี้พร้อมกัน', 'แตะการ์ดคนที่โดนชี้มากสุด'] :
    !decided ? ['ใครคือคนใน?', `วงนี้เลือก ${pinned.name}`, 'แตะเปิดการ์ดใครก่อนก็ได้'] :
    [caught ? 'ชาวเมืองชนะ!' : 'คนในชนะ!', caught ? 'เลือกถูกคน' : 'เลือกผิดคน',
      insiderShown ? `คนในคือ ${insider.name}` : 'แตะการ์ดหาคนในตัวจริงต่อได้'];
  const winner = !wordGuessed || !decided ? null : caught ? 'citizens' : 'insider';
  const citizensLost = !wordGuessed || winner === 'insider';

  const round = roundScores(players, winner);
  const total = addScores(scores, round);
  const ranking = [...players].sort((a, b) => total[b.id] - total[a.id]);
  const topScore = total[ranking[0].id];
  const champions = ranking.filter(({ id }) => topScore > 0 && total[id] === topScore).map(({ name }) => name);
  const lastRound = roundNo >= totalRounds;

  // เล่นหลายคนหน้าจะยาว ผลออกแล้วจึงเลื่อนกลับขึ้นไปให้เห็นว่าใครชนะ
  useEffect(() => {
    if (decided) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [decided]);

  // ยังไม่รู้ผลแล้วไปต่อ = เสียตานี้ไปเปล่า ๆ จึงถามก่อน
  const handleNext = () => {
    if (!canTap()) return;
    if (wordGuessed && !decided) setSkipping(true);
    else onPlayAgain(round);
  };

  const handleOpened = useCallback((id: number) => setOpenedIds(ids => [...ids, id]), [setOpenedIds]);

  return (
    <div className="game-container">
      <Card className="w-full max-w-md md:max-w-2xl">
        <CardHeader className="text-center">
          <p className="text-sm text-gray-500">ตาที่ {roundNo} จาก {totalRounds}</p>
          <CardTitle className={`${decided ? 'text-4xl' : 'text-2xl'} font-bold [overflow-wrap:anywhere] ${citizensLost ? 'text-game-accent' : 'text-game-primary'}`}>
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="text-center font-medium">
            <p>{line1}</p>
            <p>{line2}</p>
          </div>

          {lastRound && insiderShown && (
            <div className="champion bg-game-primary text-white rounded-lg p-4 w-full text-center">
              <p className="text-sm">จบครบ {totalRounds} ตา</p>
              <p className="text-xl font-bold [overflow-wrap:anywhere]">
                {champions.length > 0 ? `🏆 ${champions.join(' · ')}` : 'ไม่มีใครได้คะแนน'}
              </p>
            </div>
          )}

          <div className="w-full flex flex-wrap justify-center gap-3">
            {suspects.map(player => (
              <SuspectCard
                // เริ่มการ์ดใหม่เมื่อสลับระหว่างเลือกกับเปิด แตะเบิ้ลตอนเลือกจึงไม่เปิดการ์ด
                key={`${player.id}-${picking}`}
                player={player}
                large={suspects.length <= 4}
                opened={insiderShown || openedIds.includes(player.id)}
                pinned={player.id === pinnedId}
                dimmed={decided}
                onPick={picking ? setPinnedId : undefined}
                onOpened={handleOpened}
              />
            ))}
          </div>

          {pinned && openedIds.length === 0 && (
            <Button variant="ghost" size="sm" className="text-gray-500" onClick={() => canTap() && setPinnedId(null)}>
              เลือกผิด เลือกใหม่
            </Button>
          )}

          <div className="bg-game-neutral w-full rounded-lg p-3 text-center text-sm">
            <p>คำลับ: <span className="font-bold text-base">{secretWord}</span> ({category})</p>
            <p>ผู้คุมเกม: <span className="font-bold text-base [overflow-wrap:anywhere]">{master.name}</span></p>
          </div>

          {/* คะแนนบอกได้ว่าใครเป็นคนใน จึงรอให้การ์ดคนในเปิดก่อน */}
          {insiderShown && (
            <div className="w-full">
              <h4 className="font-medium text-center mb-1">คะแนนรวม</h4>
              <ul className="divide-y">
                {ranking.map(({ id, name }) => (
                  <li key={id} className="score-row flex items-center gap-3 py-1.5">
                    <span className="flex-1 min-w-0 [overflow-wrap:anywhere]">{name}</span>
                    <span className="text-sm text-gray-500">{round[id] > 0 && `+${round[id]}`}</span>
                    <span className="w-8 text-right text-lg font-bold text-game-primary">{total[id]}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Button
            variant={insiderShown ? "default" : "outline"}
            size="lg"
            className="w-full"
            disabled={lastRound && !insiderShown}
            onClick={handleNext}
          >
            {lastRound ? 'เริ่มชุดใหม่' : 'เล่นตาต่อไป'}
          </Button>
          {lastRound && !insiderShown && (
            <p className="text-center text-sm text-gray-500">เปิดการ์ดคนในก่อน จึงจะประกาศผู้ชนะรวม</p>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={skipping}
        title="ไปตาต่อไปเลยไหม"
        description="ยังไม่รู้ผล ตานี้จะไม่มีใครได้คะแนน"
        cancelLabel="เปิดการ์ดต่อ"
        confirmLabel="ไปต่อ"
        risky
        onCancel={() => setSkipping(false)}
        onConfirm={() => canTap() && onPlayAgain(round)}
      />
    </div>
  );
};

export default GameResult;
