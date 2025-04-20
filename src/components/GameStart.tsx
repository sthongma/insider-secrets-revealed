
import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface GameStartProps {
  onStartGame: () => void;
}

const GameStart: React.FC<GameStartProps> = ({ onStartGame }) => {
  return (
    <div className="game-container animate-fade-in">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold text-game-primary">Insider Game</CardTitle>
          <CardDescription className="text-xl mt-2">เกมจับคนใน</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="bg-game-neutral rounded-lg p-4">
            <h3 className="font-medium text-lg mb-2 text-game-primary">วิธีเล่น</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>ผู้เล่นจะได้รับบทบาทแบบสุ่ม: Master, Insider และ Citizen</li>
              <li>Master และ Insider เท่านั้นที่รู้คำลับ</li>
              <li>ทุกคนช่วยกันทายคำลับภายใน 5 นาที</li>
              <li>หลังจากทายถูก ทุกคนต้องโหวตว่าใครเป็น Insider</li>
              <li>ถ้าจับ Insider ได้ ฝ่าย Citizens ชนะ!</li>
            </ul>
          </div>
          
          <Button 
            variant="default" 
            size="lg" 
            className="game-btn-primary py-6 text-xl"
            onClick={onStartGame}
          >
            เริ่มเกม
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default GameStart;
