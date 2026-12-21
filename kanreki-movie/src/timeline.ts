// ★カット割り表（DESIGN.md の表をそのままデータにしたもの）
// 秒数・写真・カメラ・キャラ・テロップはここを書き換えるだけで反映されます。
// 曲が届いたら from/to を曲の区切りに合わせて引き直します。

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
  telop: string[];
  year: number;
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
  { no: 1, from: 0, to: 8, act: 'OP', photos: [], layout: 'none', camera: 'craneDown', sky: 'paper',
    chars: [F(0.5, 'idle', { delay: 1.5 })], telop: [], year: 1966, particles: 'light' },
  { no: 2, from: 8, to: 18, act: 'OP', photos: [], layout: 'none', camera: 'truckL', sky: 'dawn',
    chars: [F(0.5, 'walk', { fromX: 0.2 })], telop: ['1966 → 2026', '60年分の、日々。'], year: 1966, transition: 'fade' },
  // ── 起：出会い ──
  { no: 3, from: 18, to: 26, act: '起', photos: ['8E5B9AF9'], layout: 'depth', camera: 'dollyIn', sky: 'dawn',
    chars: [F(0.2, 'idle')], telop: ['むかし むかし'], year: 1970, transition: 'iris', sepia: 0.6 },
  { no: 4, pop: true, from: 26, to: 36, act: '起', photos: ['41518F83', '79CD33B5', '765D04DF'], layout: 'row', camera: 'truckL', sky: 'dawn',
    chars: [F(0.16, 'walk', { fromX: -0.1 })], telop: ['若き日の父', 'この車が自慢だったらしい'], year: 1990, transition: 'slide', sepia: 0.4 },
  { no: 5, pop: true, from: 36, to: 44, act: '起', photos: ['8F2970BF', '38EEA4D5'], layout: 'row', camera: 'dollyIn', sky: 'dawn', particles: 'hearts',
    chars: [F(0.4, 'idle'), M(0.58, 'walk', { fromX: 1.15, delay: 1 })], telop: ['そして、出会った'], year: 1992, transition: 'fade', sepia: 0.4 },
  { no: 6, from: 44, to: 52, act: '起', photos: ['091A7988', '6140E305', 'A957957E', 'A8D8F34C', '97E42C9E'], layout: 'fold', camera: 'orbit', sky: 'day', particles: 'petals',
    chars: [F(0.4, 'bow'), M(0.56, 'bow')], telop: ['19XX年（仮）', '結婚'], year: 1995, transition: 'page', sepia: 0.3 },
  { no: 7, from: 52, to: 58, act: '起', photos: ['2EDBDDD0', '1BC90051', 'D0A40656', '0C6D64BB', 'B942166D', '125538F9', 'F3C150F5', '70D2B2E2', 'B9E7429E', '6DE06C40'], layout: 'scatter', camera: 'truckR', sky: 'day', particles: 'light',
    chars: [F(0.42, 'walk', { fromX: 0.2 }), M(0.55, 'walk', { fromX: 0.33 })], telop: ['新婚旅行は ハワイ'], year: 1995, transition: 'slide', sepia: 0.3 },
  // ── 承：家族が増える ──
  { no: 8, from: 58, to: 68, act: '承', photos: ['E62D4B21', '1D7E8D74'], layout: 'depth', camera: 'craneDown', sky: 'night', particles: 'stars',
    chars: [F(0.38), M(0.6), { who: 'childA', x: 0.49, form: 'orb', delay: 2 }], telop: ['家族が、ひとり増えた'], year: 1996, transition: 'dive', sepia: 0.25 },
  { no: 9, pop: true, from: 68, to: 78, act: '承', photos: ['7E350B66', '20E6BB10', '506C6D65', '93114C9F', '2FA6017C', 'F5CF6E47'], layout: 'stack', camera: 'truckL', sky: 'day', particles: 'light',
    chars: [F(0.38, 'jump'), M(0.58), { who: 'childA', x: 0.38, form: 'orb', act: 'jump' }], telop: ['はじめての「お父さん」'], year: 1997, transition: 'page', sepia: 0.25 },
  { no: 10, from: 78, to: 88, act: '承', photos: ['6C0CE392', '78230CB2', '418FBA2B', 'AD6B1193', '4BFAF8EE', '42EE7EC2', '21DE11FA'], layout: 'scatter', camera: 'dollyOut', sky: 'day', particles: 'light',
    chars: [F(0.3), M(0.44), ...kids('orb', 'jump', [0.6, 0.7, 0.8]).map((c, i) => ({ ...c, delay: 1 + i * 2.2 }))], telop: ['また、ひとり', 'また、ひとり'], year: 1999, transition: 'flash', sepia: 0.25 },
  { no: 11, from: 88, to: 100, act: '承', photos: ['era:06_kindergarten'], layout: 'montage', camera: 'rollercoaster', sky: 'day', particles: 'flags',
    chars: [F(0.3, 'run', { fromX: 0.05 }), M(0.42, 'wave'), ...kids('kid', 'run', [0.58, 0.68, 0.78])], telop: ['2000.4.12 入園', '運動会は、いつも本気'], year: 2000, transition: 'dive', sepia: 0.2 },
  { no: 12, pop: true, from: 100, to: 110, act: '承', photos: ['58A3B168', 'F9405E18', '987B5A45', 'AF8E7BE1', '49BF38F3', '36757882'], layout: 'row', camera: 'craneUp', sky: 'day',
    chars: [F(0.3), M(0.42), ...kids('kid', 'idle', [0.58, 0.68, 0.78])], telop: ['じいちゃん、ばあちゃんも 一緒に'], year: 2003, transition: 'fade', sepia: 0.35 },
  // ── 転：子が育つ ──
  { no: 13, from: 110, to: 122, act: '転', photos: ['558F9D13', '147A80E8', '5EC09319', '52FCA1EA', 'D378637D', '9353E8A8'], layout: 'map', camera: 'truckR', sky: 'day',
    chars: [F(0.32, 'walk'), M(0.44, 'walk'), ...kids('kid', 'walk', [0.58, 0.68, 0.78])], telop: ['2008 京都', '2009 鳥取砂丘'], year: 2008, transition: 'iris', sepia: 0.15 },
  { no: 14, pop: true, from: 122, to: 132, act: '転', photos: ['AF4DDF5E', '91024CAC', '4C0C1F0D', '8932CA72', 'BD1A3743', 'DBE15A9D'], layout: 'stack', camera: 'zoomPunch', sky: 'sunset', particles: 'confetti',
    chars: [F(0.3), M(0.42), ...kids('kid', 'jump', [0.58, 0.68, 0.78])], telop: ['にぎやかすぎる毎日'], year: 2010, transition: 'flash', sepia: 0.15 },
  { no: 15, pop: true, from: 132, to: 144, act: '転', photos: ['7FC68D98', '03EB2ADA', '057FADEC', 'F06D223C', '8771BA5F', '861C787A'], layout: 'height', camera: 'craneUp', sky: 'sunset', particles: 'light',
    chars: [F(0.2), M(0.32), { who: 'childA', x: 0.5, form: 'grow' }, { who: 'childB', x: 0.62, form: 'grow', delay: 0.6 }, { who: 'childC', x: 0.74, form: 'grow', delay: 1.2 }, { who: 'childD', x: 0.86, form: 'grow', delay: 1.8 }],
    telop: ['気づけば、父より 大きくなった'], year: 2016, transition: 'slide' },
  { no: 16, pop: true, from: 144, to: 160, act: '転', photos: ['30E5D510', '6FE56D8B', 'B163AD1E', '0382B879'], layout: 'stack', camera: 'zoomPunch', sky: 'sunset', particles: 'confetti',
    chars: [F(0.78, 'flex', { scale: 1.4 })], telop: ['お父さん、まだまだ現役'], year: 2020, transition: 'flash' },
  // ── 結：また家族が増える ──
  { no: 17, pop: true, from: 160, to: 172, act: '結', photos: ['1895187A', 'A740BF2E', 'DEE12DB4', '8DBE8A98', 'E439354F', 'DC33885B', 'E6B38A37', '2BCFA120', '84CE87A0'], layout: 'scatter', camera: 'orbit', sky: 'dusk',
    chars: all('jump'), telop: ['大人になっても、集まる場所'], year: 2022, transition: 'page' },
  { no: 18, pop: true, from: 172, to: 186, act: '結', photos: ['017FA453', '14508077', 'FEEB7BCC', '38FD4113', '4776A73B'], layout: 'row', camera: 'dollyIn', sky: 'dusk', particles: 'light',
    chars: [...all('idle').map((c) => ({ ...c, x: c.x * 0.82 })), { who: 'mother', x: 0.9, fromX: 1.15, form: 'newcomer', act: 'walk', delay: 2 }],
    telop: ['家族が、また増える'], year: 2023, transition: 'fade' },
  { no: 19, from: 186, to: 200, act: '結', photos: ['2799183C', 'BBA9F3B3', '8BCFAA3B', 'E885B3B2', '29B0EF6F', '072C188B', '17100E5A', '5B5A611C', '95F62E03', 'CA8F8016'], layout: 'montage', camera: 'craneUp', sky: 'dusk', particles: 'petals',
    chars: [...all('wave').map((c) => ({ ...c, x: c.x * 0.82 })), { who: 'mother', x: 0.9, form: 'newcomer', act: 'wave' }],
    telop: ['ありがとう、と', '言われる側になった'], year: 2024, transition: 'dive' },
  { no: 20, from: 200, to: 212, act: '結', photos: ['030BB9AD', '8EB4E059', '4AA666A0', 'EE3E91E7'], layout: 'depth', camera: 'truckL', sky: 'sunset', bgPhoto: '6B3D4017',
    chars: [F(0.45, 'walk', { fromX: 0.3 }), M(0.57, 'walk', { fromX: 0.42 })], telop: ['ふたりの旅は、つづく'], year: 2024, transition: 'iris' },
  { no: 21, pop: true, from: 212, to: 218, act: '結', photos: ['55BC3895', 'B78FBE63', '6CE72389', '59CCF380', 'E5ABCE04'], layout: 'stack', camera: 'truckR', sky: 'day', particles: 'confetti',
    chars: all('jump'), telop: ['2025 大阪・関西万博'], year: 2025, transition: 'flash' },
  // ── フィナーレ ──
  { no: 22, from: 218, to: 230, act: 'フィナーレ', photos: ['era:*'], layout: 'sixty', camera: 'dollyOut', sky: 'night', particles: 'stars',
    chars: all('idle').map((c) => (c.who === 'father' ? { ...c, act: 'jump' as Act, chanchanko: true } : { ...c, act: 'wave' as Act })),
    telop: ['還暦 おめでとう'], year: 2026, transition: 'dive' },
  { no: 23, from: 230, to: 240, act: 'ED', photos: ['era:*'], layout: 'mosaic', camera: 'dollyOut', sky: 'night', particles: 'light',
    chars: all('wave'), telop: ['これからも、よろしくね。', '家族一同'], year: 2026, transition: 'fade' },
];

export const TOTAL_SECONDS = CUTS[CUTS.length - 1].to;
export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS);
