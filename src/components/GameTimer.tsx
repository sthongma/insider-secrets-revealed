
import React, { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEFAULT_TIMER } from "@/utils/gameLogic";

interface GameTimerProps {
  category: string;
  onTimeUp: () => void;
  onWordGuessed: () => void;
}

const GameTimer: React.FC<GameTimerProps> = ({ category, onTimeUp, onWordGuessed }) => {
  const [timeLeft, setTimeLeft] = useState<number>(DEFAULT_TIMER);
  const [timerActive, setTimerActive] = useState<boolean>(false);
  
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      onTimeUp();
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, timeLeft, onTimeUp]);
  
  const handleStart = () => {
    setTimerActive(true);
  };
  
  const handlePause = () => {
    setTimerActive(false);
  };
  
  const handleWordGuessed = () => {
    setTimerActive(false);
    onWordGuessed();
  };
  
  return (
    <div className="game-container">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-game-primary">ทายคำลับ</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="bg-game-neutral w-full rounded-lg p-4 text-center">
            <div className="text-sm mb-1">หมวดหมู่</div>
            <h3 className="font-bold text-xl">{category}</h3>
          </div>
          
          <div className={`timer-display ${timeLeft < 60 ? 'text-game-accent' : 'text-game-primary'}`}>
            {formatTime(timeLeft)}
          </div>
          
          <div className="w-full mt-2 bg-gray-200 rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all duration-1000 ${timeLeft < 60 ? 'bg-game-accent' : 'bg-game-primary'}`}
              style={{ width: `${(timeLeft / DEFAULT_TIMER) * 100}%` }}
            ></div>
          </div>
          
          <div className="flex gap-2 w-full mt-4">
            {!timerActive ? (
              <Button 
                variant="default" 
                size="lg" 
                className="game-btn-primary flex-1"
                onClick={handleStart}
              >
                {timeLeft === DEFAULT_TIMER ? 'เริ่มจับเวลา' : 'จับเวลาต่อ'}
              </Button>
            ) : (
              <Button 
                variant="outline" 
                size="lg" 
                className="game-btn-outline flex-1"
                onClick={handlePause}
              >
                หยุดชั่วคราว
              </Button>
            )}
          </div>
          
          <Button 
            variant="default" 
            size="lg" 
            className="game-btn-secondary w-full mt-2"
            onClick={handleWordGuessed}
          >
            ทายคำถูกแล้ว!
          </Button>
          
          <div className="text-center text-sm text-gray-500 mt-4">
            <p>Master ให้คำใบ้ และทุกคนช่วยกันทายว่าคำลับคืออะไร</p>
            <p>เมื่อทายถูกแล้ว ให้กดปุ่ม "ทายคำถูกแล้ว!"</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GameTimer;
