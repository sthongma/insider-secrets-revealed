import React, { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import ConfirmDialog from "@/components/ConfirmDialog";
import HeroCard, { HeroCardHandle } from "@/components/HeroCard";
import { burst, centreOf, jolt, move, sleep, useMood, vibrate } from "@/game/motion";
import { fanfare, miss, sting, villain, whoosh } from "@/game/sound";
import { Spot, spotTransform, tableLayout } from "@/game/tableLayout";
import { GameState, Player, ROLE_NAMES, Scores } from "@/types";
import { addScores, roundScores } from "@/utils/gameLogic";
import { useTapGuard } from "@/hooks/use-tap-guard";
import { useScreenSize } from "@/hooks/use-screen-size";
import { useSavedState } from "@/utils/savedGame";

interface GameResultProps {
  gameState: GameState;
  scores: Scores;
  roundNo: number;
  totalRounds: number;
  onPlayAgain: (round: Scores) => void;
}

const GOLD = ['#ffdd33', '#fff'];
const PARTY = ['#ffdd33', '#fff', '#22d3f5', '#ff2d83'];

const GameResult: React.FC<GameResultProps> = ({ gameState, scores, roundNo, totalRounds, onPlayAgain }) => {
  const { players, secretWord, category, wordGuessed } = gameState;
  const [openedIds, setOpenedIds] = useSavedState<number[]>('openedIds', () => []);
  // คนที่วงชี้ ต้องเลือกก่อนเปิดไพ่ และใช้ตัดสินแพ้ชนะ
  const [pinnedId, setPinnedId] = useSavedState<number | null>('pinnedId', () => null);
  // ใบที่ลอยอยู่เหนือโต๊ะ · ฉากมืดอยู่จนกว่าผลจะออก
  const [liftedId, setLiftedId] = useState<number | null>(null);
  const [dark, setDark] = useState<boolean>(false);
  const [skipping, setSkipping] = useState<boolean>(false);
  const [showScores, setShowScores] = useState<boolean>(false);
  const canTap = useTapGuard(`${skipping}-${showScores}-${pinnedId}`);
  const busy = useRef<boolean>(false);
  const dealt = useRef<Promise<unknown>>(Promise.resolve());
  const holds = useRef<Record<number, HTMLDivElement | null>>({});
  const cards = useRef<Record<number, HeroCardHandle | null>>({});
  const screen = useScreenSize();

  const master = players.find(p => p.role === 'master');
  const insider = players.find(p => p.role === 'insider');
  // ทุกคนรู้อยู่แล้วว่าใครเป็นผู้คุมเกม จึงไม่มีไพ่
  const suspects = players.filter(p => p.role !== 'master');
  const insiderShown = openedIds.includes(insider.id);
  const decided = insiderShown || openedIds.includes(pinnedId);
  const picking = wordGuessed && pinnedId === null;
  const pinned = players.find(p => p.id === pinnedId);
  const caught = pinnedId === insider.id;
  const canChange = pinned && openedIds.length === 0;
  // เจอคนในแล้ว คนในขึ้นมาอยู่กลางจอแทนคนที่วงเลือก
  const centreId = insiderShown ? insider.id : pinnedId;

  const layout = useMemo(() => tableLayout(suspects.length, screen.width, screen.height), [suspects.length, screen.width, screen.height]);
  const spotsFor = (centre: number | null): Record<number, Spot> => {
    const index = suspects.findIndex(p => p.id === centre);
    const spots = layout.spots(index < 0 ? null : index);
    return Object.fromEntries(suspects.map((p, i) => [p.id, spots[i]]));
  };
  const spots = spotsFor(centreId);

  const [title, line] =
    !wordGuessed ? ['แพ้ทั้งวง!', insiderShown ? `คนในคือ ${insider.name}` : 'หมดเวลาก่อนทายคำลับถูก'] :
    picking ? ['ใครคือคนใน?', 'นับสามแล้วชี้พร้อมกัน'] :
    !decided ? [`วงนี้เลือก ${pinned.name}`, 'แตะเปิดไพ่ใครก่อนก็ได้'] :
    caught ? ['ชาวเมืองชนะ!', `จับ ${insider.name} ได้ถูกคน`] :
    ['คนในชนะ!', insiderShown ? `${pinned ? `วงชี้ ${pinned.name} แต่` : ''}คนในคือ ${insider.name}` : `${pinned.name} ไม่ใช่คนใน แตะหาตัวจริงต่อได้`];
  const winner = !wordGuessed || !decided ? null : caught ? 'citizens' : 'insider';
  const big = !wordGuessed || decided;

  useMood(!big ? null : winner === 'citizens' ? 'lime' : 'pink');

  const round = roundScores(players, winner);
  const total = addScores(scores, round);
  const ranking = [...players].sort((a, b) => total[b.id] - total[a.id]);
  const topScore = total[ranking[0].id];
  const champions = ranking.filter(({ id }) => topScore > 0 && total[id] === topScore).map(({ name }) => name);
  const lastRound = roundNo >= totalRounds;
  const nextLabel = lastRound ? 'เริ่มชุดใหม่' : 'เล่นตาต่อไป';

  // เข้ามาครั้งแรก แจกไพ่ขึ้นมาจากขอบล่าง
  useEffect(() => {
    if (openedIds.length > 0 || pinnedId !== null) return;
    dealt.current = Promise.all(suspects.map((p, i) => {
      const delay = i * 45;
      whoosh(delay / 1000);
      return move(cards.current[p.id].el, [{ transform: 'translateY(70vh) rotate(24deg)' }, { transform: 'none' }], { duration: 520, delay });
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // เล่นหลายคนหน้าจะยาว ผลออกแล้วจึงเลื่อนกลับขึ้นไปให้เห็นว่าใครชนะ
  useEffect(() => {
    if (decided) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [decided]);

  const landInCentre = (id: number, count: number) => {
    jolt();
    vibrate(40);
    const [x, y] = centreOf(holds.current[id]);
    burst(x, y, { colours: GOLD, count });
  };

  const pick = async (id: number) => {
    const from = spotTransform(spots[id]);
    const to = spotsFor(id)[id];
    flushSync(() => { setPinnedId(id); setLiftedId(id); });
    await move(holds.current[id], [
      { transform: from },
      { transform: spotTransform({ ...to, y: to.y - 40, angle: -8, scale: to.scale * 1.45 }), offset: 0.6 },
      { transform: spotTransform(to) },
    ], { duration: 460, easing: 'cubic-bezier(.4,0,.8,1)' });
    if (!holds.current[id]) return;
    landInCentre(id, 30);
    setLiftedId(null);
  };

  const open = async (player: Player) => {
    const { id } = player;
    const hold = holds.current[id];
    const card = cards.current[id];
    const width = Math.min(230, innerWidth * 0.6);
    // ท่าของไพ่ที่ทำให้มันตั้งตรงกลางจอ ไม่ว่าช่องของมันจะเอียงหรือย่ออยู่เท่าไร
    const midScreen = ({ angle, scale }: Spot) => {
      const [x, y] = centreOf(hold);
      return `rotate(${-angle}deg) translate(${(innerWidth / 2 - x) / scale}px, ${(innerHeight * 0.44 - y) / scale}px) scale(${width / layout.cardWidth / scale})`;
    };

    flushSync(() => { setLiftedId(id); setDark(true); });
    await move(card.el, [{ transform: 'none' }, { transform: midScreen(spots[id]) }], { duration: 420 });
    await cards.current[id]?.shake();
    await cards.current[id]?.flip(true);
    if (!holds.current[id]) return;
    jolt();
    const [x, y] = centreOf(card.el);
    if (player.role === 'insider') {
      sting();
      burst(x, y, { colours: ['#ff2d83', '#fff', '#ffdd33'], count: 80, power: 17, big: true, life: 110 });
    } else {
      miss();
      burst(x, y, { colours: ['#9be22d', '#fff'], count: 20, power: 9 });
    }
    await sleep(800);
    if (!holds.current[id]) return;

    // ผลขึ้น ไพ่อาจได้ช่องใหม่ จึงวัดใหม่แล้วบินจากกลางจอลงช่องนั้น
    hold.style.transition = 'none';
    flushSync(() => { setOpenedIds(ids => [...ids, id]); setDark(false); });
    const landing = spotsFor(player.role === 'insider' ? id : centreId)[id];
    await move(card.el, [{ transform: midScreen(landing) }, { transform: 'none' }], { duration: 440 });
    if (!holds.current[id]) return;
    card.el.style.transform = '';
    hold.style.transition = '';
    setLiftedId(null);
    if (player.role === 'insider') landInCentre(id, 24);
    if (wordGuessed && !decided && (id === pinnedId || player.role === 'insider')) {
      if (caught) fanfare();
      else villain();
      burst(innerWidth / 2, innerHeight * 0.18, { colours: PARTY, count: 70, power: 14, life: 120 });
    }
  };

  const handleTap = async (player: Player) => {
    if (busy.current || !canTap() || insiderShown || openedIds.includes(player.id)) return;
    busy.current = true;
    // แตะตอนไพ่ยังแจกไม่ครบ รอให้ครบแล้วทำต่อ
    await dealt.current;
    try {
      if (picking) await pick(player.id);
      else await open(player);
    } finally {
      busy.current = false;
    }
  };

  // ยังไม่รู้ผลแล้วไปต่อ = เสียตานี้ไปเปล่า ๆ จึงถามก่อน
  const handleNext = () => {
    if (busy.current || !canTap()) return;
    if (wordGuessed && !decided) setSkipping(true);
    else onPlayAgain(round);
  };

  return (
    <main className="scene">
      <div className="say" data-big={big || undefined}>
        <h3 key={title} className="shout [overflow-wrap:anywhere]">{title}</h3>
        <p className="[overflow-wrap:anywhere]">{line}</p>
      </div>

      {lastRound && insiderShown && (
        <p className="champion">
          จบครบ {totalRounds} ตา ผู้ชนะรวม{' '}
          <b className="shout text-2xl text-game-yellow">{champions.length > 0 ? <>🏆 {champions.map((name, i) => <React.Fragment key={name}>{i > 0 && ' · '}<span className="inline-block max-w-full">{name}</span></React.Fragment>)}</> : 'ไม่มีใครได้คะแนน'}</b>
        </p>
      )}

      <div className="relative w-full shrink-0" style={{ height: layout.height }}>
        <div className="table-frame" data-full={centreId !== null || undefined} style={layout.frame}>
          {centreId === null && <span>{wordGuessed ? <>แตะไพ่<br />คนที่โดนชี้มากสุด</> : <>แตะไพ่<br />เพื่อดูบทบาท</>}</span>}
        </div>
        {suspects.map((player, i) => {
          const { id, name, role } = player;
          const opened = insiderShown || openedIds.includes(id);
          return (
            <div
              key={id}
              ref={el => { holds.current[id] = el; }}
              className="hold"
              data-pinned={id === pinnedId || undefined}
              data-centre={id === centreId || undefined}
              style={{
                width: layout.cardWidth,
                marginLeft: -layout.cardWidth / 2,
                transform: spotTransform(spots[id]),
                zIndex: id === liftedId ? 60 : id === centreId ? 40 : i,
              }}
            >
              <HeroCard
                ref={card => { cards.current[id] = card; }}
                role={role}
                label={opened ? `${name} ${ROLE_NAMES[role]}` : `${picking ? 'เลือก' : 'เปิดไพ่'} ${name}`}
                up={opened}
                flipDelay={i * 60}
                onTap={() => handleTap(player)}
              />
              <b className={`name-tag ${id === liftedId && dark ? 'opacity-0' : ''}`}>{name}</b>
              {insiderShown && round[id] > 0 && <b className="points">+{round[id]}</b>}
            </div>
          );
        })}
      </div>

      <p className="mb-1 mt-1 text-game-soft [overflow-wrap:anywhere]">
        คำลับ <b className="font-semibold text-white">{secretWord}</b> ({category}) · ผู้คุมเกม <b className="font-semibold text-white">{master.name}</b>
      </p>

      <div className="foot">
        {/* คะแนนบอกได้ว่าใครเป็นคนใน จึงรอให้ไพ่คนในเปิดก่อน */}
        {insiderShown ? (
          <div className="flex gap-2">
            <Button variant="outline" size="lg" className="w-36" onClick={() => setShowScores(true)}>คะแนน</Button>
            <Button size="lg" className="flex-1" onClick={handleNext}>{nextLabel}</Button>
          </div>
        ) : (
          <div className="flex min-h-11 flex-wrap items-center justify-center gap-x-6">
            {canChange && <Button variant="link" onClick={() => !busy.current && canTap() && setPinnedId(null)}>เปลี่ยนคน</Button>}
            {!lastRound && <Button variant="link" onClick={handleNext}>เล่นตาต่อไป</Button>}
            {lastRound && !canChange && <p className="text-game-soft">เปิดไพ่คนในก่อน จึงจะประกาศผู้ชนะรวม</p>}
          </div>
        )}
      </div>

      <Dialog open={showScores} onOpenChange={open => canTap() && setShowScores(open)}>
        <DialogContent className="max-h-[88dvh] grid-rows-[auto_minmax(0,1fr)_auto]">
          <DialogTitle>คะแนนรวม</DialogTitle>
          <DialogDescription className="sr-only">คะแนนของทุกคน มากไปน้อย</DialogDescription>
          {/* วงใหญ่แบ่งสองคอลัมน์ที่โตลงล่างอย่างเดียว ชื่อยาวตัดท้าย จึงเห็นครบทุกคนโดยไม่ต้องเลื่อน */}
          <ul
            className={`overflow-y-auto ${players.length > 8 ? 'grid grid-flow-col grid-cols-2 gap-x-6' : ''}`}
            style={players.length > 8 ? { gridTemplateRows: `repeat(${Math.ceil(players.length / 2)}, auto)` } : undefined}
          >
            {ranking.map(({ id, name }) => (
              <li key={id} className="score-row flex items-center gap-3 border-b border-white/15 py-1.5 last:border-0 text-[17px]">
                <span className={`min-w-0 flex-1 ${players.length > 8 ? 'truncate' : '[overflow-wrap:anywhere]'}`}>{name}</span>
                <span className="text-game-lime">{round[id] > 0 && `+${round[id]}`}</span>
                <span className="shout w-9 text-right text-xl">{total[id]}</span>
              </li>
            ))}
          </ul>
          <Button size="lg" className="w-full" onClick={handleNext}>{nextLabel}</Button>
        </DialogContent>
      </Dialog>

      <div className="scrim" data-on={dark || undefined} />
      {dark && <p className="lifted-name shout">{players.find(p => p.id === liftedId)?.name}</p>}

      <ConfirmDialog
        open={skipping}
        title="ไปตาต่อไปเลยไหม"
        description="ยังไม่รู้ผล ตานี้จะไม่มีใครได้คะแนน"
        cancelLabel="เปิดไพ่ต่อ"
        confirmLabel="ไปต่อ"
        risky
        onCancel={() => setSkipping(false)}
        onConfirm={() => canTap() && onPlayAgain(round)}
      />
    </main>
  );
};

export default GameResult;
