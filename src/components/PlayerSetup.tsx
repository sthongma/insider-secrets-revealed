import React, { useState } from 'react';
import { RotateCcw, Star } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Scores } from "@/types";
import { MAX_PLAYERS, MAX_ROUNDS, playerLabel } from "@/utils/gameLogic";
import { useTapGuard } from "@/hooks/use-tap-guard";

interface PlayerSetupProps {
  playerCount: number;
  playerNames: string[];
  scores: Scores;
  totalRounds: number;
  roundsDone: number;
  onTotalRoundsChange: (rounds: number) => void;
  onNewMatch: () => void;
  onPlayerCountChange: (count: number) => void;
  onPlayerNamesChange: (names: string[]) => void;
  onStartGame: (playerCount: number, playerNames: string[], masterIndex?: number) => void;
  onBack: () => void;
}

const PlayerSetup: React.FC<PlayerSetupProps> = ({
  playerCount,
  playerNames,
  scores,
  totalRounds,
  roundsDone,
  onTotalRoundsChange,
  onNewMatch,
  onPlayerCountChange,
  onPlayerNamesChange,
  onStartGame,
  onBack
}) => {
  const [selectedMaster, setSelectedMaster] = useState<string>("-1");
  const [clearing, setClearing] = useState<boolean>(false);
  const canTap = useTapGuard("setup");
  const midMatch = roundsDone > 0;

  const handlePlayerCountChange = (value: number[]) => {
    onPlayerCountChange(value[0]);
    if (parseInt(selectedMaster) >= value[0]) {
      setSelectedMaster("-1");
    }
  };

  const handleNameChange = (index: number, name: string) => {
    const newNames = [...playerNames];
    newNames[index] = name;
    onPlayerNamesChange(newNames);
  };

  const handleSubmit = () => {
    if (!canTap()) return;
    onStartGame(
      playerCount,
      playerNames.slice(0, playerCount),
      selectedMaster === "-1" ? undefined : parseInt(selectedMaster)
    );
  };

  return (
    <main className="scene">
      <h2 className="shout mb-3 mt-3 text-[34px]">ตั้งค่าผู้เล่น</h2>

      <div className="panel mb-3 w-full space-y-3 text-left">
        <div>
          <h3 className="text-xl font-semibold">จำนวนผู้เล่น: {playerCount}</h3>
          <Slider
            value={[playerCount]}
            min={4}
            max={MAX_PLAYERS}
            step={1}
            onValueChange={handlePlayerCountChange}
            className="h-11"
          />
        </div>

        {midMatch ? (
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold">ตาที่ {roundsDone + 1} จาก {totalRounds}</h3>
            <Button variant="link" size="sm" className="px-0 no-underline" onClick={() => setClearing(true)}>
              <span className="flex items-center gap-1.5 rounded-full border-2 border-input px-3 py-0.5 text-[15px] text-game-soft">
                <RotateCcw className="!size-3.5" />เริ่มนับใหม่
              </span>
            </Button>
          </div>
        ) : (
          <div>
            <h3 className="text-xl font-semibold">จำนวนตา: {totalRounds}</h3>
            <Slider
              value={[totalRounds]}
              min={1}
              max={MAX_ROUNDS}
              step={1}
              onValueChange={(value) => onTotalRoundsChange(value[0])}
              className="h-11"
            />
          </div>
        )}

        <div className="space-y-2.5">
          {Array.from({ length: playerCount }).map((_, index) => (
            <div key={index} className="relative flex items-center gap-2">
              <span className="shout w-7 shrink-0 text-center text-xl text-game-yellow">{index + 1}</span>
              <Input
                placeholder={`ชื่อผู้เล่น ${index + 1}`}
                value={playerNames[index]}
                onChange={(e) => handleNameChange(index, e.target.value)}
                className={midMatch ? "flex-1 pr-20" : "flex-1"}
              />
              {midMatch && (
                <span className={`pointer-events-none absolute right-3 flex items-center ${scores[index] ? '' : 'opacity-50'}`}>
                  <Star className="size-3.5 fill-current text-game-yellow" />
                  <span className="sr-only">คะแนน</span>
                  <span className="player-score shout w-9 text-right text-2xl">{scores[index] ?? 0}</span>
                </span>
              )}
            </div>
          ))}
        </div>

        <div>
          <h3 className="mb-2 text-xl font-semibold">เลือกผู้คุมเกม</h3>
          <Select value={selectedMaster} onValueChange={setSelectedMaster}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="สุ่มผู้คุมเกม" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="-1">สุ่มผู้คุมเกม</SelectItem>
              {Array.from({ length: playerCount }).map((_, index) => (
                <SelectItem key={index} value={index.toString()}>
                  {playerLabel(playerNames[index], index)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="foot flex gap-2">
        <Button variant="outline" size="lg" onClick={onBack} className="w-28">กลับ</Button>
        <Button size="lg" onClick={handleSubmit} className="flex-1">แจกไพ่</Button>
      </div>

      <ConfirmDialog
        open={clearing}
        title="เริ่มนับคะแนนใหม่ไหม"
        description="คะแนนทุกคนเป็น 0 และกลับไปตาที่ 1"
        cancelLabel="เล่นต่อ"
        confirmLabel="เริ่มใหม่"
        risky
        onCancel={() => setClearing(false)}
        onConfirm={() => {
          setClearing(false);
          onNewMatch();
        }}
      />
    </main>
  );
};

export default PlayerSetup;
