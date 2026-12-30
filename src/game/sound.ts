// เสียงทั้งเกมสร้างสดจากโค้ด ไม่มีไฟล์เสียง จึงเล่นได้แม้ไม่มีเน็ต
// ⛔ ตอนดูไพ่ลับ ทุกบทต้องได้ยินเสียงชุดเดียวกัน คนข้าง ๆ จะได้เดาไม่ออก

let context: AudioContext | undefined;
let out: AudioNode;
let hissing: AudioBuffer;
let waking = false;

// เบราว์เซอร์ให้มีเสียงได้หลังแตะจอเท่านั้น และมือถือปิดเสียงเองเมื่อล็อกจอหรือมีสายเข้า จึงปลุกทุกครั้งที่แตะ
const wake = () => {
  if (!window.AudioContext) return;
  if (!context) {
    context = new AudioContext();
    // หลายเสียงซ้อนกันแล้วไม่แตก
    const limiter = context.createDynamicsCompressor();
    limiter.connect(context.destination);
    out = limiter;
    hissing = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = hissing.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  if (context.state === 'running') return;
  waking = true;
  context.resume().catch(() => {}).finally(() => { waking = false; });
};
document.addEventListener('click', wake, true);

// เสียงที่ถึงเวลาตอนเครื่องยังเงียบอยู่ให้ข้ามไป ไม่เก็บไว้ดังรวมกันทีหลัง
const audible = () => context && (context.state === 'running' || waking);

const play = (source: AudioScheduledSourceNode, through: AudioNode, at: number, length: number, volume: number) => {
  const start = context.currentTime + at;
  const envelope = context.createGain();
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(volume, start + Math.min(0.008, length / 4));
  // ค้างไว้ก่อนค่อยจาง เสียงสั้น ๆ จึงได้ยินกลางแจ้ง
  envelope.gain.setValueAtTime(volume, start + length * 0.3);
  envelope.gain.exponentialRampToValueAtTime(0.001, start + length);
  through.connect(envelope).connect(out);
  source.start(start);
  source.stop(start + length);
};

interface Tone { at?: number; length?: number; volume?: number; to?: number; wave?: OscillatorType }

const tone = (pitch: number, { at = 0, length = 0.2, volume = 0.3, to = pitch, wave = 'triangle' }: Tone = {}) => {
  if (!audible()) return;
  const start = context.currentTime + at;
  const oscillator = context.createOscillator();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(pitch, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
  // คลื่นเหลี่ยมบาดหู กรองให้ทู้ลง
  const soften = context.createBiquadFilter();
  soften.frequency.value = 2600;
  oscillator.connect(soften);
  play(oscillator, soften, at, length, volume);
};

const hiss = (from: number, to: number, { at = 0, length = 0.2, volume = 0.3 } = {}) => {
  if (!audible()) return;
  const start = context.currentTime + at;
  const noise = context.createBufferSource();
  noise.buffer = hissing;
  noise.loop = true;
  const band = context.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.setValueAtTime(from, start);
  band.frequency.exponentialRampToValueAtTime(to, start + length);
  noise.connect(band);
  play(noise, band, at, length, volume);
};

const chord = (pitches: number[], options: Tone) => pitches.forEach(pitch => tone(pitch, options));

/** ไพ่หรือป้ายพุ่งผ่าน */
export const whoosh = (at = 0) => hiss(500, 2600, { at, length: 0.26, volume: 1.3 });

/** ไพ่ฟาดลงโต๊ะ */
export const thud = () => {
  tone(300, { to: 80, length: 0.26, volume: 1 });
  hiss(1400, 400, { length: 0.14, volume: 1.4 });
};

/** พลิกไพ่ */
export const snap = () => {
  hiss(1800, 4200, { length: 0.09, volume: 0.5 });
  hiss(3200, 1500, { at: 0.16, length: 0.07, volume: 0.7 });
};

/** กลองรัวเร่งขึ้นเรื่อย ๆ จนถึงตอนพลิก */
export const drumroll = (ms: number) => {
  const end = ms / 1000;
  for (let at = 0, gap = 0.15; at < end; at += gap, gap = Math.max(0.045, gap * 0.9)) {
    const k = at / end;
    tone(150 + k * 90, { to: 90, at, length: 0.12, volume: 0.25 + k * 0.4 });
    hiss(700, 500, { at, length: 0.06, volume: 0.2 + k * 0.4 });
  }
};

/** เปิดมาเจอคนใน */
export const sting = () => {
  chord([147, 175, 208], { length: 0.22, volume: 0.22, wave: 'sawtooth' });
  chord([139, 165, 196, 392], { at: 0.24, length: 1.1, volume: 0.24, wave: 'sawtooth' });
};

/** เปิดมาไม่ใช่คนใน */
export const miss = () => {
  tone(520, { to: 390, length: 0.16, volume: 0.4 });
  tone(390, { to: 240, at: 0.17, length: 0.3, volume: 0.4 });
};

/** ชาวเมืองชนะ */
export const fanfare = () => {
  [523, 659, 784].forEach((pitch, i) => tone(pitch, { at: i * 0.12, length: 0.2, volume: 0.35, wave: 'square' }));
  chord([523, 659, 784, 1047], { at: 0.38, length: 1.1, volume: 0.2, wave: 'square' });
};

/** คนในชนะ */
export const villain = () => {
  [392, 370, 349].forEach((pitch, i) => tone(pitch, { at: i * 0.2, length: 0.24, volume: 0.3, wave: 'sawtooth' }));
  chord([165, 196, 247, 330], { at: 0.62, length: 1.2, volume: 0.22, wave: 'sawtooth' });
};

/** ทายคำลับถูก */
export const ding = () => {
  tone(784, { length: 0.18, volume: 0.4 });
  tone(1175, { at: 0.12, length: 0.6, volume: 0.45 });
};

/** เหลือหนึ่งนาที */
export const warning = () => [0, 0.2].forEach(at => tone(880, { at, length: 0.16, volume: 0.35, wave: 'square' }));

/** นับถอยหลัง 10 วินาทีสุดท้าย สามวินาทีท้ายเสียงสูงขึ้น */
export const tick = (secondsLeft: number) => tone(secondsLeft <= 3 ? 1320 : 880, { length: 0.13, volume: 0.6, wave: 'square' });

/** หมดเวลา */
export const buzzer = () => [0, 0.32].forEach((at, i) => chord([185, 196], { at, length: i ? 0.9 : 0.26, volume: 0.4, wave: 'sawtooth' }));
