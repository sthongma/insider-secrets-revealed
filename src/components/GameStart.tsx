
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
          <CardTitle className="text-4xl font-bold text-game-primary">เกมจับคนใน</CardTitle>
          <CardDescription className="text-xl mt-2">ใครรู้คำลับอยู่ก่อนแล้ว?</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="bg-game-neutral rounded-lg p-4">
            <h3 className="font-medium text-lg mb-2 text-game-primary">วิธีเล่น</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>ทุกคนได้บทบาทแบบสุ่ม: ผู้คุมเกม คนใน และชาวเมือง</li>
              <li>ผู้คุมเกมกับคนในเท่านั้นที่รู้คำลับ</li>
              <li>ถามผู้คุมเกมได้เฉพาะคำถามที่ตอบว่า ใช่ / ไม่ใช่ / ไม่รู้</li>
              <li>ทายคำลับให้ถูกใน 5 นาที ไม่ทันแพ้ทั้งวง</li>
              <li>ทายถูกแล้ว นับสามแล้วชี้พร้อมกันว่าใครเป็นคนใน</li>
              <li>แตะเลือกคนที่โดนชี้มากสุด แล้วเปิดการ์ดใครก่อนก็ได้ เลือกถูกคน ชาวเมืองชนะ เลือกผิด คนในชนะ</li>
              <li>คะแนน: ชาวเมืองชนะได้คนละ 1 รวมผู้คุมเกม คนในชนะได้ 2 ครบทุกตาแล้วใครมากสุดชนะ</li>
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
