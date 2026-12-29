import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DEFAULT_TIMER } from "@/utils/gameLogic";
import { useTapGuard } from "@/hooks/use-tap-guard";
import { useSavedState } from "@/utils/savedGame";

interface GameTimerProps {
  masterName: string;
  category: string;
  onTimeUp: () => void;
  onWordGuessed: () => void;
}

const GameTimer: React.FC<GameTimerProps> = ({ masterName, category, onTimeUp, onWordGuessed }) => {
  const [timeLeft, setTimeLeft] = useSavedState<number>('timeLeft', () => DEFAULT_TIMER);
  const [timerActive, setTimerActive] = useSavedState<boolean>('timerActive', () => false);
  const [endsAt, setEndsAt] = useSavedState<number>('endsAt', () => 0);
  const [confirming, setConfirming] = useState<boolean>(false);
  const canTap = useTapGuard(confirming);
  const started = timerActive || timeLeft < DEFAULT_TIMER;
  
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        // นับจากเวลาจริง เพราะเบราว์เซอร์หยุดตัวจับเวลาตอนมือถือล็อกจอ
        setTimeLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
      }, 250);
    } else if (timeLeft === 0) {
      onTimeUp();
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, timeLeft, endsAt, setTimeLeft, onTimeUp]);
  
  // กันจอมือถือดับระหว่างจับเวลา (เบราว์เซอร์ที่ไม่รองรับก็ยังเล่นได้)
  useEffect(() => {
    if (!timerActive || !('wakeLock' in navigator)) return;

    let lock: WakeLockSentinel | undefined;
    let ended = false;
    const keepAwake = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const newLock = await navigator.wakeLock.request('screen');
        if (ended) newLock.release();
        else lock = newLock;
      } catch {
        // แบตต่ำหรือเบราว์เซอร์ไม่อนุญาต
      }
    };

    keepAwake();
    document.addEventListener('visibilitychange', keepAwake);
    return () => {
      ended = true;
      document.removeEventListener('visibilitychange', keepAwake);
      lock?.release();
    };
  }, [timerActive]);

  const handleStart = () => {
    if (!canTap()) return;
    setEndsAt(Date.now() + timeLeft * 1000);
    setTimerActive(true);
  };
  
  const handlePause = () => {
    setTimerActive(false);
  };
  
  // หยุดเวลาไว้ก่อน แล้วถามยืนยัน เพราะเข้าหน้าโหวตแล้วย้อนกลับไม่ได้
  const handleWordGuessed = () => {
    if (!canTap()) return;
    setTimerActive(false);
    setConfirming(true);
  };

  const handleNotYet = () => {
    if (!canTap()) return;
    setConfirming(false);
    setEndsAt(Date.now() + timeLeft * 1000);
    setTimerActive(true);
  };
  
  return (
    <div className="game-container">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-game-primary">ทายคำลับ</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="bg-game-neutral w-full rounded-lg p-4 text-center">
            <p className="text-sm text-gray-500">ผู้คุมเกมคือ</p>
            <h3 className="font-bold text-xl">{masterName}</h3>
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
            disabled={!started}
            onClick={handleWordGuessed}
          >
            ทายคำถูกแล้ว!
          </Button>
          
          <div className="text-center text-sm text-gray-500 mt-4">
            <p>ถามผู้คุมเกมได้เฉพาะคำถามที่ตอบว่า ใช่ / ไม่ใช่ / ไม่รู้</p>
            <p>เมื่อทายถูกแล้ว ให้กดปุ่ม "ทายคำถูกแล้ว!"</p>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={confirming}>
        <AlertDialogContent className="font-prompt max-w-[90vw] sm:max-w-md rounded-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>ทายคำลับถูกแล้วใช่ไหม</AlertDialogTitle>
            <AlertDialogDescription>หยุดเวลาไว้แล้ว ถ้าใช่จะไปหน้าโหวต และย้อนกลับมาไม่ได้</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel onClick={handleNotYet}>ยัง เล่นต่อ</AlertDialogCancel>
            <AlertDialogAction onClick={() => canTap() && onWordGuessed()}>ถูกแล้ว ไปโหวต</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default GameTimer;
