// ★場面の並び（DESIGN.md の表をそのままデータにしたもの）
// 秒数は曲（白いバラとさんじゅうにねん・5分44秒）の流れに合わせてあります。
//   story  … ちびキャラだけの物語（src/Stories.tsx）
//   photos … 写真のページめくり（1枚・2枚・3枚・4枚を混ぜる。最低表示時間あり）
//   video  … 動画（白いフチの紙に入れて見せる。startAt＝元の動画の何秒目から使うか）
//   mosaic … 最後の写真のモザイク
// 写真の頭に「!」をつけたものは、時間が足りなくても間引かず必ず出す。
// story の offset … アニメの頭を何秒ぶん飛ばすか（短くした場面）
// 画面に出る文字は歌詞だけ（src/lyrics.ts）。

import type { StoryId } from './Stories';

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const TRANSITION_FRAMES = 18; // 場面と場面を重ねるフレーム数

export type Layout = 'none' | 'sixty' | 'mosaic' | 'single' | 'row' | 'fold' | 'scatter' | 'stack' | 'montage' | 'map' | 'height';
export type Camera = 'still' | 'dollyIn' | 'dollyOut' | 'truckL' | 'truckR' | 'craneUp' | 'craneDown' | 'orbit' | 'zoomPunch' | 'rollercoaster';
export type Sky = 'paper' | 'dawn' | 'day' | 'sunset' | 'dusk' | 'night';
export type Transition = 'fade' | 'iris' | 'slide' | 'page';
export type Particles = 'none' | 'light' | 'hearts' | 'petals' | 'confetti' | 'stars' | 'flags';

type Base = { from: number; to: number; transition?: Transition; note: string };
export type Scene =
  | (Base & { kind: 'story'; story: StoryId; offset?: number })
  | (Base & { kind: 'video'; src: string; startAt: number; volume?: number })
  | (Base & { kind: 'photos'; photos: string[]; sepia?: number; seed?: number })
  | (Base & { kind: 'sixty' | 'mosaic'; photos: string[] });

export const SCENES: Scene[] = [
  { kind: 'story', story: 'opening', from: 0, to: 14.5, note: '前奏：白い紙に地平線、若いお父さんが歩いてくる' },
  { kind: 'photos', from: 14.5, to: 38, transition: 'fade', sepia: 0.35, seed: 0, note: 'お父さんの若いころ・ふたりの出会い',
    photos: ['era:00_roots', '8E5B9AF9', '41518F83', '79CD33B5', '765D04DF', '8F2970BF', '38EEA4D5', 'era:01_dating'] },
  { kind: 'story', story: 'meeting', offset: 2.5, from: 38, to: 52, transition: 'iris', note: '桜の木の下で出会って、ふたりで家へ' },
  { kind: 'photos', from: 52, to: 75, transition: 'fade', sepia: 0.2, seed: 1, note: '結婚・新婚旅行',
    photos: ['091A7988', '6140E305', 'A957957E', 'A8D8F34C', '97E42C9E', '2EDBDDD0', '1BC90051', 'D0A40656', '0C6D64BB', 'B942166D', '125538F9', 'F3C150F5', '70D2B2E2', 'B9E7429E', '6DE06C40'] },
  { kind: 'story', story: 'births', offset: 1.2, from: 75, to: 90, transition: 'iris', note: '1回目のサビ：夜空から星が降りてきて、子どもがひとりずつ' },
  { kind: 'photos', from: 90, to: 124, transition: 'fade', sepia: 0.12, seed: 2, note: '赤ちゃん・きょうだい・幼稚園',
    photos: ['E62D4B21', '1D7E8D74', '20E6BB10', '7E350B66', '506C6D65', '93114C9F', '2FA6017C', 'F5CF6E47', '6C0CE392', '78230CB2', '418FBA2B', 'AD6B1193', '4BFAF8EE', '42EE7EC2', '21DE11FA', 'era:06_kindergarten', '58A3B168', 'F9405E18', '987B5A45', 'AF8E7BE1', '49BF38F3', '36757882'] },
  { kind: 'story', story: 'growing', from: 124, to: 141, transition: 'slide', note: '家族で歩く道。季節がめぐって子どもが大きくなる' },
  { kind: 'photos', from: 141, to: 190, transition: 'fade', seed: 3, note: '2回目のサビ：おでかけ・旅行・成長',
    photos: ['558F9D13', '147A80E8', '5EC09319', '52FCA1EA', 'D378637D', '9353E8A8', '2A0F153C', '9050C5B0', 'B392D950', '69F8CC2F', '05ED219B', '628BA807', 'BA26F066', 'AF4DDF5E', '91024CAC', '4C0C1F0D', '8932CA72', 'BD1A3743', 'DBE15A9D', 'E1D46235', '9F79254D', '7FC68D98', '03EB2ADA', '057FADEC', 'F06D223C', '8771BA5F', '861C787A', '84CE87A0', '2BCFA120', 'D2481BBD', '7C5037B5', 'D87E8C1B', '30E5D510', '0382B879', '71DEFEA1', 'D99315AD', '9D32B822', '6F1F9939', '7CA5B5FA', '24DAE2FE'] },
  { kind: 'story', story: 'work', offset: 1, from: 190, to: 203, transition: 'iris', note: '夕方の街。疲れたお父さんに家族がかけよる' },
  { kind: 'photos', from: 203, to: 226, transition: 'fade', seed: 4, note: '大きくなった家族',
    photos: ['1895187A', 'A740BF2E', 'DEE12DB4', '8DBE8A98', 'E439354F', 'DC33885B', 'E6B38A37', 'EC3D3A92', '017FA453', '09C9B097', '38FD4113', '5C4D9564', '4776A73B', '5B5A611C'] },
  { kind: 'story', story: 'departures', from: 226, to: 240, transition: 'fade', note: '子どもはそれぞれの道へ → 新しい家族と一緒に帰ってきて、みんなそろう' },
  { kind: 'photos', from: 240, to: 266, transition: 'fade', seed: 6, note: '「増えていく家族と…」：お祝いの日（10枚は必ず出す）',
    photos: ['!29B0EF6F', '!1A7A2F3D', '!072C188B', '!A6C5E292', '!8BCFAA3B', '!21A688BF', '!1E61D5D7', '!AB18C070', '!17100E5A', '!E885B3B2'] },
  { kind: 'photos', from: 266, to: 275, transition: 'fade', seed: 5, note: 'ふたりの旅',
    photos: ['6B3D4017', '030BB9AD', '8EB4E059', '4AA666A0', '5265C3CD', 'D6D1A68B', 'EE3E91E7', 'era:12_couple_trips'] },
  { kind: 'photos', from: 275, to: 286, transition: 'page', seed: 2, note: 'いま（3枚は必ず出す）',
    photos: ['!86436943', '!A5E9C879', '!798BECAF'] },
  { kind: 'video', src: 'video/reveal.mp4', startAt: 8.6, from: 286, to: 292.5, transition: 'fade', note: '動画（大事なところだけ）' },
  { kind: 'story', story: 'finale', offset: 1, from: 292.5, to: 309, transition: 'iris', note: '後奏：夜の丘にみんな集まって花火（wifeA・wifeC も）' },
  { kind: 'story', story: 'thanks', from: 309, to: 323, transition: 'fade', note: '夜空に「いつもありがとう」と手書きで。家族みんなでハート' },
  { kind: 'mosaic', from: 323, to: 335, transition: 'fade', photos: ['era:*'], note: '全部の写真のモザイク＋みんなで手をふる' },
  { kind: 'photos', from: 335, to: 343.6, transition: 'fade', seed: 0, note: '最後の1枚：みんなでお祝いした日の写真（大きく、そのまま暗転）',
    photos: ['!32ED3B81'] },
];

export const TOTAL_SECONDS = SCENES[SCENES.length - 1].to;
export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS);
