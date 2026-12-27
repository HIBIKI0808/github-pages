// ちびキャラ（もらったポーズ表から切り出した10ポーズ＋立ち姿）
// beats で「何秒から何のポーズ」かを並べるだけで、お芝居をつけられる。
import React from 'react';
import { Img, spring, staticFile } from 'remotion';
import sizes from '../charaSizes.json';

// wifeA / wifeC = あとから家族に加わったキャラ（childA / childC と並ぶ）
export type Who = 'father' | 'mother' | 'childA' | 'childB' | 'childC' | 'childD' | 'wifeA' | 'wifeC';
export type Pose = 'stand' | 'wave' | 'heart' | 'peace' | 'open' | 'jump' | 'think' | 'shy' | 'wave2' | 'crouch' | 'hips';
export const POSES: Pose[] = ['stand', 'wave', 'heart', 'peace', 'open', 'jump', 'think', 'shy', 'wave2', 'crouch', 'hips'];

export const BASE_H = 430; // scale=1 のときの画面上の背の高さ(px)

// beat: その時刻からのポーズと位置。位置は次の beat に向かって歩いて動く
export type Beat = { t: number; pose?: Pose; x?: number; walk?: boolean; flip?: boolean; scale?: number; hop?: boolean; hide?: boolean };

type Props = { who: Who; beats: Beat[]; time: number; fps: number; ground: number; camX?: number; depth?: number; seed?: number; appearAt?: number; enter?: 'pop' | 'fade' | 'none' };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

export const stateAt = (beats: Beat[], time: number) => {
  // 位置・大きさは beat の間を補間、ポーズ・向きは直前の beat のもの
  let i = 0;
  while (i + 1 < beats.length && beats[i + 1].t <= time) i++;
  const cur = beats[i];
  const nxt = beats[i + 1];
  const carry = <K extends keyof Beat>(k: K): Beat[K] | undefined => {
    for (let j = i; j >= 0; j--) if (beats[j][k] !== undefined) return beats[j][k];
    return undefined;
  };
  const x0 = carry('x') ?? 0.5;
  const s0 = carry('scale') ?? 1;
  let x = x0, scale = s0, moving = false;
  if (nxt && (nxt.x !== undefined || nxt.scale !== undefined) && time >= cur.t) {
    const p = Math.min(1, (time - cur.t) / Math.max(0.001, nxt.t - cur.t));
    const e = cur.walk ? p : smooth(p);
    if (nxt.x !== undefined) { x = lerp(x0, nxt.x, e); moving = cur.walk === true && nxt.x !== x0; }
    if (nxt.scale !== undefined) scale = lerp(s0, nxt.scale, smooth(p));
  }
  return { x, scale, moving, pose: (carry('pose') ?? 'stand') as Pose, flip: carry('flip') ?? false, hop: cur.hop ?? false, hide: cur.hide ?? false, since: time - cur.t, beatIndex: i };
};

export const Chibi: React.FC<Props> = ({ who, beats, time, fps, ground, camX = 0, depth = 1, seed = 0, appearAt, enter = 'pop' }) => {
  const st = stateAt(beats, time);
  const start = appearAt ?? beats[0].t;
  if (time < start || st.hide) return null;
  const f = time * fps + seed * 11;
  const ap = enter === 'none' ? 1 : spring({ frame: (time - start) * fps, fps, config: { damping: 11, stiffness: 130 } });
  // ポーズが切り替わった瞬間に少しだけ「ぽよん」
  const sw = spring({ frame: st.since * fps, fps, config: { damping: 9, stiffness: 220 } });
  const squash = st.beatIndex > 0 ? (1 - sw) * 0.08 : 0;

  let y = 0, rot = 0;
  if (st.moving) { y = -Math.abs(Math.sin(f * 0.3)) * 16; rot = Math.sin(f * 0.3) * 4; }
  else if (st.pose === 'jump' || st.hop) { const ph = (f % 30) / 30; y = -Math.max(0, Math.sin(ph * Math.PI * 2)) * 60; }
  else rot = Math.sin(f / 45) * 1.2;
  const breathe = 1 + Math.sin(f / 20) * 0.012;

  const h = BASE_H * st.scale;
  const px = st.x * 1920 - camX * depth;
  const s = enter === 'fade' ? 1 : 0.3 + 0.7 * ap;
  const pose = st.moving ? 'stand' : st.pose;
  return (
    <div style={{ position: 'absolute', left: px, top: ground, transformOrigin: '50% 100%', opacity: enter === 'fade' ? ap : Math.min(1, ap * 2),
      transform: `translate(-50%, -100%) translateY(${y}px) rotate(${rot}deg) scale(${s * (1 + squash)}, ${s * (1 - squash) * breathe})` }}>
      {/* 足もとの影（鉛筆でぐるっと塗ったような） */}
      <div style={{ position: 'absolute', left: '50%', bottom: -8 - y, width: h * 0.42 * (1 + y / 200), height: 16, marginLeft: -h * 0.21 * (1 + y / 200), borderRadius: '50%', background: 'rgba(74,59,42,.18)', filter: 'blur(2px)' }} />
      <Img src={staticFile(`chara/${who}/${pose}.png`)} style={{ height: ((sizes as Record<string, Record<string, number[]>>)[who]?.[pose]?.[1] ?? 720) * (h / 720), display: 'block', transform: st.flip ? 'scaleX(-1)' : undefined }} />
    </div>
  );
};

// 星の光が人の形になる、など「生まれる」時のきらきら
export const Sparkle: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  if (t < 0 || t > 1.2) return null;
  const k = t / 1.2;
  return (
    <svg style={{ position: 'absolute', left: x - 150, top: y - 150, overflow: 'visible' }} width={300} height={300}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const r1 = 30 + k * 90, r2 = 50 + k * 120;
        return <line key={i} x1={150 + Math.cos(a) * r1} y1={150 + Math.sin(a) * r1} x2={150 + Math.cos(a) * r2} y2={150 + Math.sin(a) * r2} stroke="#e8b84a" strokeWidth={4} strokeLinecap="round" opacity={1 - k} />;
      })}
    </svg>
  );
};
