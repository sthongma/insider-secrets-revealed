
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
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
import { MAX_PLAYERS, MAX_ROUNDS, playerLabel, uniqueNames } from "@/utils/gameLogic";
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
  const names = uniqueNames(playerCount, playerNames);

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
    <div className="game-container animate-fade-in">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-game-primary">ตั้งค่าผู้เล่น</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div>
            <h3 className="text-lg font-medium mb-2">จำนวนผู้เล่น: {playerCount}</h3>
            <Slider
              value={[playerCount]}
              min={4}
              max={MAX_PLAYERS}
              step={1}
              onValueChange={handlePlayerCountChange}
              className="my-4"
            />
          </div>

          {midMatch ? (
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">ตาที่ {roundsDone + 1} จาก {totalRounds}</h3>
              <Button variant="outline" size="sm" onClick={() => setClearing(true)}>
                เริ่มนับใหม่
              </Button>
            </div>
          ) : (
            <div>
              <h3 className="text-lg font-medium mb-2">จำนวนตา: {totalRounds}</h3>
              <Slider
                value={[totalRounds]}
                min={1}
                max={MAX_ROUNDS}
                step={1}
                onValueChange={(value) => onTotalRoundsChange(value[0])}
                className="my-4"
              />
            </div>
          )}
          
          <Separator className="my-2" />
          
          {midMatch && <p className="text-right text-sm font-medium -mb-3">คะแนน</p>}

          <div className="space-y-3 mt-2">
            {Array.from({ length: playerCount }).map((_, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="w-6 text-center font-medium">{index + 1}</span>
                <Input
                  placeholder={`ชื่อผู้เล่น ${index + 1}`}
                  value={playerNames[index]}
                  onChange={(e) => handleNameChange(index, e.target.value)}
                  className="flex-1"
                />
                {midMatch && (
                  <span className="player-score w-8 text-right text-lg font-bold text-game-primary">{scores[names[index]] ?? 0}</span>
                )}
              </div>
            ))}
          </div>

          <Separator className="my-2" />

          <div>
            <h3 className="text-lg font-medium mb-2">เลือกผู้คุมเกม</h3>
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
          
          <div className="flex gap-2 mt-4">
            <Button variant="outline" onClick={onBack} className="flex-1">
              กลับ
            </Button>
            <Button 
              variant="default" 
              onClick={handleSubmit} 
              className="flex-1"
            >
              เริ่มเกม
            </Button>
          </div>
        </CardContent>
      </Card>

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
    </div>
  );
};

export default PlayerSetup;
