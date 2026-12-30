import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ConfirmDialog";
import { sparkArt } from "@/game/heroArt";
import { useMood } from "@/game/motion";
import { tick, warning } from "@/game/sound";
import { DEFAULT_TIMER } from "@/utils/gameLogic";
import { useTapGuard } from "@/hooks/use-tap-guard";
import { useSavedState } from "@/utils/savedGame";

interface GameTimerProps {
  masterName: string;
  onTimeUp: () => void;
  onWordGuessed: () => void;
}

const GameTimer: React.FC<GameTimerProps> = ({ masterName, onTimeUp, onWordGuessed }) => {
  const [timeLeft, setTimeLeft] = useSavedState<number>('timeLeft', () => DEFAULT_TIMER);
  const [timerActive, setTimerActive] = useSavedState<boolean>('timerActive', () => false);
  const [endsAt, setEndsAt] = useSavedState<number>('endsAt', () => 0);
  const [confirming, setConfirming] = useState<boolean>(false);
  const started = timerActive || timeLeft < DEFAULT_TIMER;
  const canTap = useTapGuard(`${confirming}-${started}`);
  const lastMinute = timeLeft < 60;

  useMood(lastMinute ? 'pink' : null);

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

  useEffect(() => {
    if (!timerActive) return;
    if (timeLeft === 60) warning();
    if (timeLeft > 0 && timeLeft <= 10) tick(timeLeft);
  }, [timerActive, timeLeft]);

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

  // หยุดเวลาไว้ก่อน แล้วถามยืนยัน เพราะไปต่อแล้วย้อนกลับไม่ได้
  const handleWordGuessed = () => {
    if (!canTap()) return;
    setTimerActive(false);
    setConfirming(true);
  };

  const handleNotYet = () => {
    if (!canTap()) return;
    setConfirming(false);
    handleStart();
  };

  return (
    <main className="scene">
      <h2 className="shout mt-[3vh] text-[34px]">{!started ? 'พร้อมหรือยัง?' : timerActive ? 'ถามให้ไว!' : 'หยุดอยู่'}</h2>
      <p className="text-[17px] [overflow-wrap:anywhere]">ผู้คุมเกมคือ <b className="font-semibold text-game-yellow">{masterName}</b></p>
      <p className="text-[17px]">ตอบได้แค่ ใช่ / ไม่ใช่ / ไม่รู้</p>

      <div
        // ใกล้หมดเวลา ตัวเลขเต้นทุกวินาที
        key={lastMinute && timerActive ? timeLeft : 'steady'}
        className={`timer-display shout ${lastMinute && timerActive ? 'timer-beat' : ''} ${started && !timerActive ? 'opacity-50' : ''}`}
      >
        {formatTime(timeLeft)}
      </div>

      <div className="fuse" data-hot={lastMinute || undefined}>
        <i style={{ transform: `scaleX(${timeLeft / DEFAULT_TIMER})` }} />
        <span className="fuse-spark" style={{ left: `${(timeLeft / DEFAULT_TIMER) * 100}%` }}>
          <span className={timerActive ? 'fuse-burn' : ''} dangerouslySetInnerHTML={{ __html: sparkArt }} />
        </span>
      </div>

      <div className="w-full">
        {started ? (
          <>
            <Button size="lg" className="w-full" onClick={handleWordGuessed}>ทายคำถูกแล้ว!</Button>
            <Button variant="link" onClick={timerActive ? handlePause : handleStart}>
              {timerActive ? 'หยุดชั่วคราว' : 'จับเวลาต่อ'}
            </Button>
          </>
        ) : (
          <>
            <Button size="lg" className="w-full" onClick={handleStart}>เริ่มจับเวลา</Button>
            <p className="flex min-h-11 items-center justify-center text-game-soft">ทายถูกเมื่อไร กดปุ่มนี้อีกครั้ง</p>
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirming}
        title="ทายคำลับถูกแล้วใช่ไหม"
        description="เวลาหยุดอยู่ ไปต่อแล้วย้อนกลับไม่ได้"
        cancelLabel="ยัง เล่นต่อ"
        confirmLabel="ถูกแล้ว ไปจับคนใน"
        onCancel={handleNotYet}
        onConfirm={() => canTap() && onWordGuessed()}
      />
    </main>
  );
};

export default GameTimer;
