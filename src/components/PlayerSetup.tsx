
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface PlayerSetupProps {
  onStartGame: (playerCount: number, playerNames: string[], masterIndex?: number) => void;
  onBack: () => void;
}

const PlayerSetup: React.FC<PlayerSetupProps> = ({ onStartGame, onBack }) => {
  const [playerCount, setPlayerCount] = useState<number>(4);
  const [playerNames, setPlayerNames] = useState<string[]>(Array(10).fill(''));
  const [selectedMaster, setSelectedMaster] = useState<number>(-1); // -1 means random

  const handlePlayerCountChange = (value: number[]) => {
    setPlayerCount(value[0]);
    if (selectedMaster >= value[0]) {
      setSelectedMaster(-1);
    }
  };

  const handleNameChange = (index: number, name: string) => {
    const newNames = [...playerNames];
    newNames[index] = name;
    setPlayerNames(newNames);
  };

  const handleSubmit = () => {
    onStartGame(playerCount, playerNames.slice(0, playerCount), selectedMaster >= 0 ? selectedMaster : undefined);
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
              max={10}
              step={1}
              onValueChange={handlePlayerCountChange}
              className="my-4"
            />
          </div>
          
          <Separator className="my-2" />
          
          <div className="space-y-3 mt-2 max-h-[300px] overflow-y-auto pr-2">
            {Array.from({ length: playerCount }).map((_, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="w-6 text-center font-medium">{index + 1}</span>
                <Input
                  placeholder={`ชื่อผู้เล่น ${index + 1}`}
                  value={playerNames[index]}
                  onChange={(e) => handleNameChange(index, e.target.value)}
                  className="flex-1"
                />
              </div>
            ))}
          </div>

          <Separator className="my-2" />

          <div>
            <h3 className="text-lg font-medium mb-2">เลือก Master</h3>
            <RadioGroup value={selectedMaster.toString()} onValueChange={(value) => setSelectedMaster(parseInt(value))}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="-1" id="random" />
                <Label htmlFor="random">สุ่ม Master</Label>
              </div>
              {Array.from({ length: playerCount }).map((_, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <RadioGroupItem value={index.toString()} id={`player-${index}`} />
                  <Label htmlFor={`player-${index}`}>
                    {playerNames[index] || `ผู้เล่น ${index + 1}`}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
          
          <div className="flex gap-2 mt-4">
            <Button variant="outline" onClick={onBack} className="flex-1">
              กลับ
            </Button>
            <Button 
              variant="default" 
              onClick={handleSubmit} 
              className="flex-1 bg-game-primary hover:bg-blue-900"
            >
              เริ่มเกม
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PlayerSetup;
