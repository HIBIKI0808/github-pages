// ★カット割り表（DESIGN.md の表をそのままデータにしたもの）
// 画面に出る文字は歌詞だけ（src/lyrics.ts）。カット側には文字を持たせない。
// 秒数・写真・カメラ・キャラ・テロップはここを書き換えるだけで反映されます。
// 秒数は曲（白いバラとさんじゅうにねん・5分44秒）の区切りに合わせてあります。

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const TRANSITION_FRAMES = 15; // 次のカットと重ねるフレーム数

export type Camera =
  | 'still' | 'dollyIn' | 'dollyOut' | 'truckL' | 'truckR'
  | 'craneUp' | 'craneDown' | 'orbit' | 'zoomPunch' | 'rollercoaster';
export type Layout =
  | 'none' | 'single' | 'row' | 'fold' | 'scatter' | 'stack'
  | 'montage' | 'map' | 'height' | 'sixty' | 'mosaic' | 'depth';
export type Sky = 'paper' | 'dawn' | 'day' | 'sunset' | 'dusk' | 'night';
export type Particles = 'none' | 'light' | 'hearts' | 'petals' | 'confetti' | 'stars' | 'flags';
export type Transition = 'fade' | 'iris' | 'flash' | 'slide' | 'dive' | 'page';
export type Who = 'father' | 'mother' | 'childA' | 'childB' | 'childC' | 'childD';
export type Act = 'idle' | 'walk' | 'jump' | 'bow' | 'wave' | 'run' | 'flex';
export type Form = 'chara' | 'orb' | 'kid' | 'grow' | 'newcomer';

export type CharOnStage = {
  who: Who;
  x: number; // 画面の横位置（0=左端, 1=右端）
  fromX?: number; // ここから x まで移動して登場
  act?: Act;
  form?: Form; // orb=光の玉 / kid=小さな影 / grow=影→キャラに変身 / newcomer=光の輪郭
  scale?: number;
  delay?: number; // 登場の遅れ（秒）
  chanchanko?: boolean;
};

export type Cut = {
  no: number;
  from: number; // 秒
  to: number; // 秒
  act: string;
  photos: string[]; // 写真のファイル名先頭8文字。'era:06_kindergarten' でその時代すべて
  layout: Layout;
  camera: Camera;
  sky: Sky;
  particles?: Particles;
  bgPhoto?: string; // 背景いっぱいに敷く写真（奥行きで立体的に動く）
  pop?: boolean; // 人物を切り抜いて額から飛び出させる
  chars: CharOnStage[];
  transition?: Transition; // このカットに入るときのつなぎ方
  sepia?: number; // 古い写真らしさ 0〜1
};

const F = (x: number, act: Act = 'idle', o: Partial<CharOnStage> = {}): CharOnStage => ({ who: 'father', x, act, ...o });
const M = (x: number, act: Act = 'idle', o: Partial<CharOnStage> = {}): CharOnStage => ({ who: 'mother', x, act, ...o });
const kids = (form: Form, act: Act, xs = [0.62, 0.7, 0.78], o: Partial<CharOnStage> = {}): CharOnStage[] =>
  (['childA', 'childB', 'childC'] as Who[]).map((who, i) => ({ who, x: xs[i], act, form, delay: i * 0.3, ...o }));
const all = (act: Act, o: Partial<CharOnStage> = {}): CharOnStage[] => [
  { who: 'childA', x: 0.14, act, ...o },
  { who: 'childB', x: 0.27, act, ...o },
  { who: 'father', x: 0.42, act, ...o },
  { who: 'mother', x: 0.56, act, ...o },
  { who: 'childC', x: 0.71, act, ...o },
  { who: 'childD', x: 0.85, act, ...o },
];

export const CUTS: Cut[] = [
  // ── オープニング ──
  { no: 1, from: 0, to: 7, act: 'OP', photos: [], layout: 'none', camera: 'craneDown', sky: 'paper',
    chars: [F(0.5, 'idle', { delay: 1.5 })], particles: 'light' },
  { no: 2, from: 7, to: 15, act: 'OP', photos: [], layout: 'none', camera: 'truckL', sky: 'dawn',
    chars: [F(0.5, 'walk', { fromX: 0.2 })], transition: 'fade' },
  // ── 起：出会い ──
  { no: 3, from: 15, to: 24, act: '起', photos: ['8E5B9AF9'], layout: 'depth', camera: 'dollyIn', sky: 'dawn',
    chars: [F(0.2, 'idle')], transition: 'iris', sepia: 0.6 },
  { no: 4, pop: true, from: 24, to: 35, act: '起', photos: ['41518F83', '79CD33B5', '765D04DF'], layout: 'row', camera: 'truckL', sky: 'dawn',
    chars: [F(0.16, 'walk', { fromX: -0.1 })], transition: 'slide', sepia: 0.4 },
  { no: 5, pop: true, from: 35, to: 45, act: '起', photos: ['8F2970BF', '38EEA4D5'], layout: 'row', camera: 'dollyIn', sky: 'dawn', particles: 'hearts',
    chars: [F(0.4, 'idle'), M(0.58, 'walk', { fromX: 1.15, delay: 1 })], transition: 'fade', sepia: 0.4 },
  { no: 6, from: 45, to: 56, act: '起', photos: ['091A7988', '6140E305', 'A957957E', 'A8D8F34C', '97E42C9E'], layout: 'fold', camera: 'orbit', sky: 'day', particles: 'petals',
    chars: [F(0.4, 'bow'), M(0.56, 'bow')], transition: 'page', sepia: 0.3 },
  { no: 7, from: 56, to: 65, act: '起', photos: ['2EDBDDD0', '1BC90051', 'D0A40656', '0C6D64BB', 'B942166D', '125538F9', 'F3C150F5', '70D2B2E2', 'B9E7429E', '6DE06C40'], layout: 'scatter', camera: 'truckR', sky: 'day', particles: 'light',
    chars: [F(0.42, 'walk', { fromX: 0.2 }), M(0.55, 'walk', { fromX: 0.33 })], transition: 'slide', sepia: 0.3 },
  // ── 承：家族が増える ──
  { no: 8, from: 65, to: 75, act: '承', photos: ['E62D4B21', '1D7E8D74', '20E6BB10'], layout: 'depth', camera: 'craneDown', sky: 'night', particles: 'stars',
    chars: [F(0.38), M(0.6), { who: 'childA', x: 0.49, form: 'orb', delay: 2 }], transition: 'dive', sepia: 0.25 },
  { no: 9, pop: true, from: 75, to: 84, act: '承', photos: ['7E350B66', '20E6BB10', '506C6D65', '93114C9F', '2FA6017C', 'F5CF6E47'], layout: 'stack', camera: 'truckL', sky: 'day', particles: 'light',
    chars: [F(0.38, 'jump'), M(0.58), { who: 'childA', x: 0.38, form: 'orb', act: 'jump' }], transition: 'page', sepia: 0.25 },
  { no: 10, from: 84, to: 93, act: '承', photos: ['6C0CE392', '78230CB2', '418FBA2B', 'AD6B1193', '4BFAF8EE', '42EE7EC2', '21DE11FA'], layout: 'scatter', camera: 'dollyOut', sky: 'day', particles: 'light',
    chars: [F(0.3), M(0.44), ...kids('orb', 'jump', [0.6, 0.7, 0.8]).map((c, i) => ({ ...c, delay: 1 + i * 2.2 }))], transition: 'flash', sepia: 0.25 },
  { no: 11, from: 93, to: 102, act: '承', photos: ['era:06_kindergarten'], layout: 'montage', camera: 'rollercoaster', sky: 'day', particles: 'flags',
    chars: [F(0.3, 'run', { fromX: 0.05 }), M(0.42, 'wave'), ...kids('kid', 'run', [0.58, 0.68, 0.78])], transition: 'dive', sepia: 0.2 },
  { no: 12, pop: true, from: 102, to: 111, act: '承', photos: ['58A3B168', 'F9405E18', '987B5A45', 'AF8E7BE1', '49BF38F3', '36757882'], layout: 'row', camera: 'craneUp', sky: 'day',
    chars: [F(0.3), M(0.42), ...kids('kid', 'idle', [0.58, 0.68, 0.78])], transition: 'fade', sepia: 0.35 },
  // ── 転：子が育つ ──
  { no: 13, from: 111, to: 128, act: '転', photos: ['558F9D13', '147A80E8', '5EC09319', '52FCA1EA', 'D378637D', '9353E8A8', '2A0F153C', '9050C5B0', 'B392D950', '69F8CC2F', '05ED219B', '628BA807', 'BA26F066'], layout: 'map', camera: 'truckR', sky: 'day',
    chars: [F(0.32, 'walk'), M(0.44, 'walk'), ...kids('kid', 'walk', [0.58, 0.68, 0.78])], transition: 'iris', sepia: 0.15 },
  { no: 14, pop: true, from: 128, to: 142, act: '転', photos: ['AF4DDF5E', '91024CAC', '4C0C1F0D', '8932CA72', 'BD1A3743', 'DBE15A9D', 'E1D46235', '9F79254D'], layout: 'stack', camera: 'zoomPunch', sky: 'sunset', particles: 'confetti',
    chars: [F(0.3), M(0.42), ...kids('kid', 'jump', [0.58, 0.68, 0.78])], transition: 'flash', sepia: 0.15 },
  { no: 15, pop: true, from: 142, to: 170, act: '転', photos: ['7FC68D98', '03EB2ADA', '057FADEC', 'F06D223C', '8771BA5F', '861C787A', '84CE87A0', '2BCFA120', '9332F61A', 'D2481BBD', '7C5037B5', 'D87E8C1B'], layout: 'height', camera: 'craneUp', sky: 'sunset', particles: 'light',
    chars: [F(0.2), M(0.32), { who: 'childA', x: 0.5, form: 'grow' }, { who: 'childB', x: 0.62, form: 'grow', delay: 0.6 }, { who: 'childC', x: 0.74, form: 'grow', delay: 1.2 }, { who: 'childD', x: 0.86, form: 'grow', delay: 1.8 }], transition: 'slide' },
  { no: 16, pop: true, from: 170, to: 195, act: '転', photos: ['30E5D510', '0382B879', '6FE56D8B', '71DEFEA1', 'B163AD1E', 'D99315AD', '9D32B822', '6F1F9939', '7CA5B5FA', '24DAE2FE'], layout: 'stack', camera: 'zoomPunch', sky: 'sunset', particles: 'confetti',
    chars: [F(0.78, 'flex', { scale: 1.4 })], transition: 'flash' },
  // ── 結：また家族が増える ──
  { no: 17, pop: true, from: 195, to: 212, act: '結', photos: ['1895187A', 'A740BF2E', 'DEE12DB4', '8DBE8A98', 'E439354F', 'DC33885B', 'E6B38A37', 'EC3D3A92'], layout: 'scatter', camera: 'orbit', sky: 'dusk',
    chars: all('jump'), transition: 'page' },
  { no: 18, pop: true, from: 212, to: 231, act: '結', photos: ['017FA453', '09C9B097', '14508077', '43240933', '7F4D73B5', 'FEEB7BCC', '38FD4113', '4875814D', '5C4D9564', '4776A73B', '5B5A611C'], layout: 'row', camera: 'dollyIn', sky: 'dusk', particles: 'light',
    chars: [...all('idle').map((c) => ({ ...c, x: c.x * 0.82 })), { who: 'mother', x: 0.9, fromX: 1.15, form: 'newcomer', act: 'walk', delay: 2 }], transition: 'fade' },
  { no: 20, from: 231, to: 246, act: '結', photos: ['030BB9AD', '8EB4E059', '4AA666A0', '5265C3CD', 'D6D1A68B', 'EE3E91E7'], layout: 'depth', camera: 'truckL', sky: 'sunset', bgPhoto: '6B3D4017',
    chars: [F(0.45, 'walk', { fromX: 0.3 }), M(0.57, 'walk', { fromX: 0.42 })], transition: 'iris' },
  { no: 19, from: 246, to: 275, act: '結', photos: ['AFAB72A8', '2799183C', '29B0EF6F', 'BBA9F3B3', 'EFCAD6DB', '072C188B', '21A688BF', '2819EDBD', 'A6C5E292', 'AB18C070', '1A7A2F3D', '1E61D5D7', '17100E5A', 'E885B3B2', '8BCFAA3B', '95F62E03', 'CA8F8016', 'E867C774'], layout: 'montage', camera: 'craneUp', sky: 'dusk', particles: 'petals',
    chars: [...all('wave').map((c) => ({ ...c, x: c.x * 0.82 })), { who: 'mother', x: 0.9, form: 'newcomer', act: 'wave' }], transition: 'dive' },
  { no: 21, pop: true, from: 275, to: 290, act: '結', photos: ['55BC3895', 'B78FBE63', '6CE72389', '59CCF380', 'E5ABCE04', '0E799F85', '203EB030', '5E8C2BEF'], layout: 'stack', camera: 'truckR', sky: 'day', particles: 'confetti',
    chars: all('jump'), transition: 'flash' },
  // ── フィナーレ ──
  { no: 22, from: 290, to: 316, act: 'フィナーレ', photos: ['era:*'], layout: 'sixty', camera: 'dollyOut', sky: 'night', particles: 'stars',
    chars: all('idle').map((c) => (c.who === 'father' ? { ...c, act: 'jump' as Act, chanchanko: true } : { ...c, act: 'wave' as Act })), transition: 'dive' },
  { no: 23, from: 316, to: 343.6, act: 'ED', photos: ['era:*'], layout: 'mosaic', camera: 'dollyOut', sky: 'night', particles: 'light',
    chars: all('wave'), transition: 'fade' },
];

export const TOTAL_SECONDS = CUTS[CUTS.length - 1].to;
export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS);
