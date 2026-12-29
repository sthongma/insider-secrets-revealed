
import React, { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Player } from "@/types";
import { useTapGuard } from "@/hooks/use-tap-guard";
import { useSavedState } from "@/utils/savedGame";

interface VotingPhaseProps {
  players: Player[];
  onVotingComplete: (votes: Record<number, number>) => void;
}

const VotingPhase: React.FC<VotingPhaseProps> = ({ players, onVotingComplete }) => {
  const [currentPlayerIndex, setCurrentPlayerIndex] = useSavedState<number>('voterIndex', () => 0);
  const [votes, setVotes] = useSavedState<Record<number, number>>('votes', () => ({}));
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const canTap = useTapGuard(currentPlayerIndex);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPlayerIndex]);
  
  const currentPlayer = players[currentPlayerIndex];
  // ทุกคนรู้อยู่แล้วว่าใครเป็นผู้คุมเกม จึงไม่ใช่ผู้ต้องสงสัย
  const otherPlayers = players.filter(p => p.id !== currentPlayer.id && p.role !== 'master');
  
  const handleVote = () => {
    if (!canTap() || selectedId === null) return;

    // บันทึกการโหวต
    const newVotes = { ...votes, [currentPlayer.id]: selectedId };
    setVotes(newVotes);
    setSelectedId(null);
    
    // ไปยังผู้เล่นถัดไป
    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex(prevIndex => prevIndex + 1);
    } else {
      // ถ้าเป็นผู้เล่นสุดท้ายแล้ว
      onVotingComplete(newVotes);
    }
  };
  
  return (
    <div className="game-container">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-game-primary">จับคนใน</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="sticky top-0 z-10 bg-game-neutral w-full rounded-lg p-4 text-center">
            <h3 className="font-bold text-xl">{currentPlayer.name}</h3>
            <p className="text-sm text-gray-500">เลือกคนที่คุณคิดว่าเป็นคนใน</p>
          </div>
          
          <div key={currentPlayer.id} className="w-full space-y-2 mt-2">
            {otherPlayers.map(player => (
              <Button 
                key={player.id}
                variant={player.id === selectedId ? "default" : "outline"}
                aria-pressed={player.id === selectedId}
                className="player-btn justify-start w-full"
                onClick={() => canTap() && setSelectedId(player.id)}
              >
                {player.name}
              </Button>
            ))}
          </div>

          <div className="sticky bottom-0 w-full bg-white py-2">
            <Button
              variant="default"
              size="lg"
              className="game-btn-primary w-full"
              disabled={selectedId === null}
              onClick={handleVote}
            >
              ยืนยันโหวต
            </Button>
          </div>
          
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

export default VotingPhase;
