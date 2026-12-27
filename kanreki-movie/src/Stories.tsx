// ちびキャラだけの物語シーン（手描きの風景の中でお芝居する）
// どのシーンも「t=シーン内の秒数」で書いてある。キャラの動きは beats（何秒に・どこへ・どのポーズ）。
// 風景は奥・中・手前の3層に分けて、カメラが動くと奥ほどゆっくり動く（立体感）。
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Beat, Chibi, Sparkle, Who } from './components/Chibi';
import { Building, Cloud, Falling, Flower, Hill, House, mix, Moon, Star, Sun, Tree } from './components/Scenery';
import { Rough, SketchDefs } from './components/Sketch';
import { FONT } from './components/Lyrics';

export type StoryId = 'opening' | 'meeting' | 'births' | 'growing' | 'work' | 'departures' | 'finale' | 'thanks' | 'ending';

const cl = (v: number) => Math.max(0, Math.min(1, v));
// a 秒から len 秒かけて 0→1
const dr = (t: number, a: number, len = 1.5) => cl((t - a) / len);
const ez = (v: number) => v * v * (3 - 2 * v);

// 空（水彩でさっと塗った感じ）
const Sky: React.FC<{ top: string; bottom: string }> = ({ top, bottom }) => (
  <AbsoluteFill style={{ background: `linear-gradient(${top}, ${bottom})` }} />
);

// 3層の風景＋キャラ。layers の各要素は「奥行き係数」つき（0=動かない, 1=手前）
const Stage: React.FC<{ camX: number; layers: { f: number; el: React.ReactNode }[]; children?: React.ReactNode; front?: React.ReactNode }> = ({ camX, layers, children, front }) => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
      <SketchDefs />
      {layers.map((l, i) => <g key={i} transform={`translate(${-camX * l.f},0)`}>{l.el}</g>)}
    </svg>
    {children}
    {front ? <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}><SketchDefs />{front}</svg> : null}
  </AbsoluteFill>
);

type Cast = { who: Who; beats: Beat[]; appearAt?: number; enter?: 'pop' | 'fade' | 'none'; depth?: number };
const Actors: React.FC<{ cast: Cast[]; t: number; fps: number; ground: number; camX?: number }> = ({ cast, t, fps, ground, camX = 0 }) => (
  <>
    {cast.map((c, i) => <Chibi key={c.who + i} who={c.who} beats={c.beats} time={t} fps={fps} ground={ground} camX={camX} depth={c.depth ?? 1} seed={i} appearAt={c.appearAt} enter={c.enter} />)}
  </>
);

// ── 1. はじまり：白い紙に地平線が描かれ、若いお父さんが歩いてくる ──
const Opening: React.FC<{ t: number; f: number; fps: number }> = ({ t, f, fps }) => {
  const camX = interpolate(t, [0, 15], [0, 160]);
  return (
    <>
      <Sky top="#fbf6ec" bottom="#f4ead8" />
      <Stage camX={camX} layers={[
        { f: 0.1, el: <><Sun x={1450} y={250} frame={f} seed={11} draw={dr(t, 2, 1.5)} /><Cloud x={500} y={230} frame={f} seed={12} draw={dr(t, 3, 1.2)} /><Cloud x={1050} y={160} s={0.7} frame={f} seed={13} draw={dr(t, 3.6, 1.2)} /></> },
        { f: 0.35, el: <Hill yLine={760} amp={40} color="#cfe0b8" frame={f} seed={14} draw={dr(t, 0.6, 2)} /> },
        { f: 1, el: <>
          <Hill yLine={880} amp={14} color="#b5d39a" frame={f} seed={15} draw={dr(t, 1.2, 2)} x0={-400} x1={2600} />
          <Tree x={1500} y={900} s={1.3} frame={f} seed={16} draw={dr(t, 3.5, 2)} season="summer" />
          {[300, 360, 900, 1180, 1700, 1760].map((x, i) => <Flower key={i} x={x} y={925 + (i % 2) * 18} frame={f} seed={20 + i} draw={dr(t, 4.5 + i * 0.2, 0.8)} color={['#f2a0a8', '#f6d36b', '#a9c8ef'][i % 3]} />)}
        </> },
      ]}>
        <Actors t={t} fps={fps} ground={935} camX={camX} cast={[
          { who: 'father', appearAt: 4.5, enter: 'fade', beats: [{ t: 4.5, x: -0.05, walk: true }, { t: 9, x: 0.42, pose: 'stand' }, { t: 9.6, pose: 'think' }, { t: 12, pose: 'wave' }, { t: 14, pose: 'hips' }] },
        ]} />
      </Stage>
    </>
  );
};

// ── 2. 出会い：桜の木の下で、お父さんとお母さんが出会う → 一緒に歩いて家へ ──
const Meeting: React.FC<{ t: number; f: number; fps: number }> = ({ t, f, fps }) => {
  const camX = interpolate(t, [10, 16.5], [0, 900], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ez });
  return (
    <>
      <Sky top="#e9f1f7" bottom="#fbeef0" />
      <Stage camX={camX} layers={[
        { f: 0.15, el: <><Cloud x={420} y={200} frame={f} seed={31} /><Cloud x={1500} y={150} s={0.8} frame={f} seed={32} /><Cloud x={2300} y={230} s={0.9} frame={f} seed={33} /></> },
        { f: 0.4, el: <Hill yLine={740} amp={45} color="#d7e6c3" frame={f} seed={34} x1={3200} /> },
        { f: 1, el: <>
          <Hill yLine={890} amp={12} color="#c3dca6" frame={f} seed={35} x1={3400} />
          <Tree x={960} y={905} s={1.8} frame={f} seed={36} season="spring" />
          <House x={1760} y={905} s={1.15} frame={f} seed={37} draw={dr(t, 11.5, 3)} />
          {[1450, 1520, 2050, 2110].map((x, i) => <Flower key={i} x={x} y={930} frame={f} seed={40 + i} draw={dr(t, 13 + i * 0.3, 0.8)} />)}
        </> },
      ]} front={<g opacity={interpolate(t, [0, 1, 15, 17], [0, 1, 1, 0.4])}><Falling kind="petal" frame={f} n={22} seed={2} /></g>}>
        <Actors t={t} fps={fps} ground={945} camX={camX} cast={[
          { who: 'father', enter: 'fade', beats: [{ t: 0, x: -0.05, walk: true }, { t: 4, x: 0.4, pose: 'stand' }, { t: 4.8, pose: 'shy' }, { t: 7.5, pose: 'heart' }, { t: 10, walk: true, pose: 'stand' }, { t: 16, x: 0.83, pose: 'wave' }] },
          { who: 'mother', enter: 'fade', beats: [{ t: 0.4, x: 1.05, walk: true, flip: true }, { t: 4.4, x: 0.6, pose: 'stand' }, { t: 5.2, pose: 'shy', flip: false }, { t: 7.9, pose: 'heart' }, { t: 10, walk: true, pose: 'stand' }, { t: 16, x: 0.99, pose: 'wave2' }] },
        ]} />
      </Stage>
      {/* ふたりの間に小さなハート */}
      {t > 7.5 && t < 10.5 ? (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <SketchDefs />
          <g opacity={interpolate(t, [7.5, 8, 10, 10.5], [0, 1, 1, 0])} transform={`translate(960, ${620 - (t - 7.5) * 30}) scale(${0.8 + 0.1 * Math.sin(f / 6)})`}>
            <Rough frame={f} seed={50} stroke="#c9505f" wash="#f29aa6" fill="#e07585" shape={{ t: 'path', d: 'M0,30 C-70,-20 -40,-70 0,-30 C40,-70 70,-20 0,30Z' }} />
          </g>
        </svg>
      ) : null}
    </>
  );
};

// ── 3. 家族がふえる：夜空から星がひとつずつ降りてきて、子どもになる ──
// 生まれた順：長男（スーツ）→ 次男（黒ジャケット・白インナー）→ 三男（緑）→ 四男（グレー）
const KIDS: Who[] = ['childB', 'childA', 'childC', 'childD'];
const Births: React.FC<{ t: number; f: number; fps: number }> = ({ t, f, fps }) => {
  const lands = [3, 6, 9, 11.5];
  const xs = [0.58, 0.67, 0.76, 0.85];
  const G = 935;
  return (
    <>
      <Sky top="#28305e" bottom="#6a5f8f" />
      <Stage camX={interpolate(t, [0, 17], [0, 120])} layers={[
        { f: 0.05, el: <>
          <Moon x={1600} y={190} frame={f} seed={61} />
          {Array.from({ length: 22 }, (_, i) => <Star key={i} x={(i * 397) % 1900 + 30} y={60 + ((i * 211) % 420)} s={0.5 + (i % 3) * 0.2} frame={f} seed={70 + i} />)}
        </> },
        { f: 0.4, el: <Hill yLine={770} amp={40} color="#4a5a7a" frame={f} seed={62} /> },
        { f: 1, el: <>
          <Hill yLine={890} amp={12} color="#5f7a6a" frame={f} seed={63} x1={2500} />
          <House x={430} y={905} s={1.2} frame={f} seed={64} light={1} wall="#e8d7b8" />
        </> },
      ]} />
      {/* 落ちてくる星（光のすじつき） */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <SketchDefs />
        {lands.map((L, i) => {
          const p = (t - (L - 1.3)) / 1.3;
          if (p < 0 || p > 1) return null;
          const x = xs[i] * 1920 - 120 * (1 - p), y = 80 + (G - 200 - 80) * ez(p);
          return (
            <g key={i}>
              <line x1={x - 160 * (1 - p * 0.5)} y1={y - 220} x2={x} y2={y} stroke="#fbe7a1" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
              <Star x={x} y={y} s={1.6} frame={f} seed={90 + i} twinkle={false} />
            </g>
          );
        })}
      </svg>
      {lands.map((L, i) => <Sparkle key={i} x={xs[i] * 1920} y={G - 100} t={t - L} />)}
      <Actors t={t} fps={fps} ground={G} cast={[
        { who: 'father', enter: 'none', beats: [{ t: 0, x: 0.3 }, { t: 3.3, pose: 'open' }, { t: 6.4, pose: 'jump' }, { t: 9.4, pose: 'heart' }, { t: 12.5, pose: 'wave' }] },
        { who: 'mother', enter: 'none', beats: [{ t: 0, x: 0.42 }, { t: 3.5, pose: 'shy' }, { t: 6.4, pose: 'open' }, { t: 9.4, pose: 'heart' }, { t: 12.5, pose: 'wave2' }] },
        ...KIDS.map((who, i): Cast => ({ who, appearAt: lands[i], beats: [{ t: lands[i], x: xs[i], scale: 0.5, pose: 'jump' }, { t: lands[i] + 1.6, pose: (['peace', 'wave', 'open', 'heart'] as const)[i] }, { t: 13, pose: 'jump' }] })),
      ]} />
    </>
  );
};

// ── 4. 大きくなる道：家族で歩いていくと季節がめぐり、子どもがだんだん大きくなる ──
const SEASONS = [
  { top: '#eaf2f8', bottom: '#fbeef0', ground: '#c3dca6', far: '#d7e6c3', tree: 'spring' as const, fall: 'petal' as const },
  { top: '#a9d2f0', bottom: '#f6f1dc', ground: '#9fcb7f', far: '#b9d9a0', tree: 'summer' as const, fall: null },
  { top: '#f3d9b5', bottom: '#f7ead2', ground: '#d6c08a', far: '#e2c79a', tree: 'autumn' as const, fall: 'leaf' as const },
  { top: '#dfe6ee', bottom: '#f4f4f2', ground: '#eef1f4', far: '#dbe2ea', tree: 'winter' as const, fall: 'snow' as const },
];
const SEG = 1900; // 1季節ぶんの長さ（手前の層で）
const Growing: React.FC<{ t: number; f: number; fps: number; dur: number }> = ({ t, f, fps, dur }) => {
  const walkEnd = dur - 3.5;
  const camX = interpolate(t, [0, walkEnd], [0, SEG * 3.4], { extrapolateRight: 'clamp', easing: (v) => (v < 0.06 ? (v / 0.06) ** 2 * 0.03 : v > 0.94 ? 1 - ((1 - v) / 0.06) ** 2 * 0.03 : v) });
  const pos = camX / SEG; // 0〜3.4
  const si = Math.min(3, Math.floor(pos + 0.5));
  const blend = (k: 'top' | 'bottom' | 'ground' | 'far') => {
    const a = Math.min(3, Math.floor(pos)), b = Math.min(3, a + 1);
    const m = cl((pos - a - 0.35) / 0.3);
    return mix(SEASONS[a][k], SEASONS[b][k], m);
  };
  const crowns = ['#f3b9c4', '#8fba7a', '#e0a050', '#f4f6f8'];
  const ca = Math.min(3, Math.floor(pos)), cm = cl((pos - ca - 0.35) / 0.3);
  const crown = mix(crowns[ca], crowns[Math.min(3, ca + 1)], cm);
  const wint = pos > 2.7;
  const grow = interpolate(t, [1, walkEnd], [0.5, 0.95], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const trees = Array.from({ length: 16 }, (_, i) => ({ x: 400 + i * 480 + (i % 3) * 60, si: Math.min(3, Math.floor((400 + i * 480) / SEG)) }));
  const b = (x: number): Beat[] => [{ t: 0, x, walk: true }, { t: walkEnd, x: x + 0.004, pose: 'stand' }, { t: walkEnd + 0.6, pose: 'jump' }];
  return (
    <>
      <Sky top={blend('top')} bottom={blend('bottom')} />
      <Stage camX={camX} layers={[
        { f: 0.05, el: <>
          {si === 1 ? <Sun x={1500 + camX * 0.05} y={200} frame={f} seed={101} /> : <Cloud x={1300 + camX * 0.05} y={190} frame={f} seed={102} />}
          <Cloud x={500 + camX * 0.05 - t * 8} y={300} s={0.8} frame={f} seed={103} opacity={0.9} />
          {si < 3 ? <Birds x={700 + camX * 0.05 + t * 30} y={250} frame={f} seed={104} /> : null}
        </> },
        { f: 0.2, el: <Hill yLine={700} amp={60} color={blend('far')} frame={f} seed={103} x1={4000} /> },
        { f: 0.5, el: <>
          <Hill yLine={800} amp={25} color={blend('ground')} frame={f} seed={104} x1={6000} opacity={0.75} />
          {trees.filter((_, i) => i % 2 === 0).map((tr, i) => <Tree key={i} x={tr.x * 0.55 + 200} y={810} s={0.75} frame={f} seed={110 + i} crown={crown} season={wint ? 'winter' : 'summer'} opacity={0.85} />)}
        </> },
        { f: 1, el: <>
          <rect x={-400} y={895} width={9000} height={200} fill={blend('ground')} />
          <Rough frame={f} seed={120} shape={{ t: 'line', x1: -400, y1: 897, x2: 8600, y2: 897 }} sw={2} />
          {/* 道（手前の小石） */}
          {Array.from({ length: 60 }, (_, i) => <ellipse key={i} cx={i * 150 + (i % 4) * 30} cy={1000 + (i % 3) * 25} rx={10} ry={5} fill="none" stroke="#8a7a62" strokeWidth={1.5} />)}
          {trees.filter((_, i) => i % 2 === 1).map((tr, i) => <Tree key={i} x={tr.x} y={900} s={1.1} frame={f} seed={130 + i} crown={crown} season={wint ? 'winter' : 'summer'} />)}
          {Array.from({ length: 18 }, (_, i) => i * 420 + 150).filter((x) => x < SEG * 2).map((x, i) => <Flower key={i} x={x} y={905} frame={f} seed={150 + i} color={['#f2a0a8', '#f6d36b', '#a9c8ef'][i % 3]} />)}
        </> },
      ]} front={<>
        {SEASONS.map((s, i) => s.fall ? <g key={i} opacity={cl(1 - Math.abs(pos - i) * 1.6)}><Falling kind={s.fall} frame={f} n={20} seed={i + 5} /></g> : null)}
      </>}>
        <Actors t={t} fps={fps} ground={985} camX={0} cast={[
          { who: 'father', enter: 'none', beats: b(0.8) },
          { who: 'mother', enter: 'none', beats: b(0.68) },
          ...KIDS.map((who, i): Cast => ({ who, enter: 'none', beats: b(0.55 - i * 0.095).map((x) => ({ ...x, scale: grow })) })),
        ]} />
      </Stage>
    </>
  );
};

// 鳥（手描きの「へ」の字）
const Birds: React.FC<{ x: number; y: number; frame: number; seed: number }> = ({ x, y, frame, seed }) => (
  <g>
    {[[0, 0], [70, 30], [-60, 40]].map(([dx, dy], i) => {
      const flap = Math.sin(frame / 5 + i) * 10;
      return <path key={i} d={`M${x + dx - 22},${y + dy + flap} Q${x + dx - 10},${y + dy - 8} ${x + dx},${y + dy + 2} Q${x + dx + 10},${y + dy - 8} ${x + dx + 22},${y + dy + flap}`} fill="none" stroke="#5a4a3a" strokeWidth={2.4} strokeLinecap="round" />;
    })}
  </g>
);

// ── 5. がんばるお父さん：夕方の街。疲れてしゃがんだお父さんに、家族がかけよる ──
const Work: React.FC<{ t: number; f: number; fps: number }> = ({ t, f, fps }) => {
  const camX = interpolate(t, [0, 15], [-60, 120]);
  const sky = interpolate(t, [0, 15], [0, 1]);
  return (
    <>
      <Sky top={mix('#f2b27a', '#8b78b0', sky)} bottom={mix('#fbe2b8', '#f2b88f', sky)} />
      <Stage camX={camX} layers={[
        { f: 0.1, el: <Sun x={1450} y={560 + t * 12} s={1.3} frame={f} seed={201} color="#f59a5a" rays={false} /> },
        { f: 0.35, el: <>{[200, 380, 560, 760, 980, 1180, 1400, 1620, 1850].map((x, i) => <Building key={i} x={x} y={880} w={150 + (i % 3) * 30} h={300 + ((i * 97) % 220)} frame={f} seed={210 + i} color={['#c7b8a8', '#b8a89c', '#d2c2b0'][i % 3]} lit={interpolate(t, [2, 12], [0.1, 0.6])} />)}</> },
        { f: 1, el: <>
          <rect x={-400} y={885} width={2900} height={200} fill="#d9cdb8" />
          <Rough frame={f} seed={230} shape={{ t: 'line', x1: -400, y1: 887, x2: 2500, y2: 887 }} />
          {[120, 820, 1520].map((x, i) => <Rough key={i} frame={f} seed={240 + i} shape={{ t: 'rect', x, y: 960, w: 160, h: 10 }} wash="#fff" stroke="#bfb29c" sw={1.4} />)}
        </> },
      ]}>
        <Actors t={t} fps={fps} ground={935} camX={camX} cast={[
          { who: 'father', enter: 'fade', beats: [{ t: 0, x: -0.05, walk: true }, { t: 4, x: 0.35, pose: 'stand' }, { t: 4.5, pose: 'think' }, { t: 7, pose: 'crouch' }, { t: 10.6, pose: 'hips' }, { t: 12.2, pose: 'jump' }] },
          { who: 'mother', appearAt: 8.2, enter: 'fade', beats: [{ t: 8.2, x: 1.05, walk: true, flip: true }, { t: 10, x: 0.5, pose: 'heart', flip: false }, { t: 12.2, pose: 'open' }] },
          ...KIDS.map((who, i): Cast => ({ who, appearAt: 8.5 + i * 0.25, enter: 'fade', beats: [{ t: 8.5 + i * 0.25, x: 1.08 + i * 0.05, walk: true, flip: true, scale: 0.95 }, { t: 10.2 + i * 0.25, x: 0.62 + i * 0.1, pose: (['open', 'peace', 'wave', 'heart'] as const)[i], flip: false }, { t: 12.2, pose: 'jump' }] })),
        ]} />
      </Stage>
    </>
  );
};

// ── 6. 旅立ちと、ふえる家族：夕焼けの丘。子どもたちはそれぞれの道へ。
//    しばらくして、子どもたちが新しい家族（wifeA・wifeC）と一緒に帰ってくる。みんなそろってジャンプ ──
const Departures: React.FC<{ t: number; f: number; fps: number }> = ({ t, f, fps }) => {
  const leave = [1.2, 2.0, 2.8, 3.6];
  const dirs = [-1, 1, 1, -1];
  const camX = interpolate(t, [0, 15], [0, 140]);
  // 帰ってくる：[だれ, 出てくる時刻, 来る方向, 止まる位置, 着いてからのポーズ]
  const back: [Who, number, 1 | -1, number, 'peace' | 'shy' | 'wave' | 'open'][] = [
    ['childA', 6.2, 1, 0.56, 'peace'], ['wifeA', 6.5, 1, 0.64, 'shy'],
    ['childC', 7.0, 1, 0.76, 'wave'], ['wifeC', 7.3, 1, 0.84, 'shy'],
    ['childB', 7.6, -1, 0.12, 'open'], ['childD', 7.9, -1, 0.2, 'peace'],
  ];
  return (
    <>
      <Sky top="#f0a77a" bottom="#fbe0b0" />
      <Stage camX={camX} layers={[
        { f: 0.08, el: <Sun x={1500} y={520 + t * 14} s={1.5} frame={f} seed={301} color="#f38b5a" rays={false} /> },
        { f: 0.3, el: <Hill yLine={760} amp={50} color="#d9a07a" frame={f} seed={302} /> },
        { f: 1, el: <>
          <Hill yLine={880} amp={16} color="#c8b07a" frame={f} seed={303} x1={2600} />
          <Tree x={300} y={895} s={1.6} frame={f} seed={304} season="autumn" />
          {/* 分かれ道 */}
          <Rough frame={f} seed={305} shape={{ t: 'path', d: 'M760,1080 Q900,960 760,900 M1160,1080 Q1020,960 1300,900' }} stroke="#9a7a5a" sw={3} />
        </> },
      ]} front={<g opacity={0.8}><Falling kind="leaf" frame={f} n={12} seed={9} /></g>}>
        <Actors t={t} fps={fps} ground={940} camX={camX} cast={[
          { who: 'father', enter: 'none', beats: [{ t: 0, x: 0.3 }, { t: 1, pose: 'wave' }, { t: 5, pose: 'think' }, { t: 9.6, pose: 'open' }, { t: 12.2, pose: 'jump' }] },
          { who: 'mother', enter: 'none', beats: [{ t: 0, x: 0.39 }, { t: 1.2, pose: 'wave2' }, { t: 5.2, pose: 'shy' }, { t: 9.8, pose: 'heart' }, { t: 12.2, pose: 'jump' }] },
          ...KIDS.map((who, i): Cast => ({ who, enter: 'none', beats: [{ t: 0, x: 0.52 + i * 0.08, scale: 0.95 }, { t: leave[i] - 0.8, pose: 'wave' }, { t: leave[i], walk: true, flip: dirs[i] < 0, pose: 'stand' }, { t: leave[i] + 2.6, x: dirs[i] < 0 ? -0.12 : 1.15 }, { t: leave[i] + 2.8, hide: true }] })),
          // 帰ってくるときは別の役として出す（wifeA・wifeC はここで初登場）
          ...back.map(([who, at, dir, x, pose]): Cast => {
            const sc = who.startsWith('wife') ? 0.88 : 0.95;
            return { who, appearAt: at, enter: 'fade', beats: [{ t: at, x: dir > 0 ? 1.12 : -0.12, walk: true, flip: dir > 0, scale: sc }, { t: at + 2.6, x, pose: 'stand', flip: false }, { t: at + 3, pose }, { t: 10.4, pose: who.startsWith('wife') ? 'heart' : pose }, { t: 12.2, pose: 'jump' }] };
          }),
        ]} />
      </Stage>
      {[['wifeA', 0.64, 9.6], ['wifeC', 0.84, 10]].map(([, x, at]) => <Sparkle key={String(at)} x={(x as number) * 1920 - camX} y={760} t={t - (at as number)} />)}
    </>
  );
};

// 手描きの花火
const Firework: React.FC<{ x: number; y: number; t: number; color: string; f: number; seed: number }> = ({ x, y, t, color, f, seed }) => {
  if (t < 0 || t > 2.2) return null;
  const k = ez(cl(t / 0.9));
  const o = 1 - cl((t - 1.2) / 1);
  return (
    <g opacity={o}>
      {t < 0.25 ? <line x1={x} y1={y + 300} x2={x} y2={y + 300 * (1 - t / 0.25)} stroke={color} strokeWidth={3} /> : null}
      {t >= 0.25 ? Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const r1 = 40 + k * 110, r2 = 70 + k * 170;
        return <Rough key={i} frame={f} seed={seed + i} stroke={color} sw={3} roughness={1} shape={{ t: 'line', x1: x + Math.cos(a) * r1, y1: y + Math.sin(a) * r1 + t * 20, x2: x + Math.cos(a) * r2, y2: y + Math.sin(a) * r2 + t * 30 }} />;
      }) : null}
    </g>
  );
};

// ── 7. みんなでお祝い：夜の丘に家族が集まって、花火があがる ──
const Finale: React.FC<{ t: number; f: number; fps: number }> = ({ t, f, fps }) => {
  const fw = [[6.5, 560, 280, '#f2c14e'], [7.6, 1350, 230, '#f08a8a'], [9, 900, 170, '#9ad0f0'], [10.5, 1600, 330, '#c79ad8'], [12, 420, 220, '#f6d36b'], [13.2, 1100, 260, '#f08a8a'], [15, 760, 200, '#9ad0f0'], [15.6, 1450, 210, '#f2c14e']] as const;
  const from = [-0.1, -0.1, 1.1, 1.1];
  const to = [0.1, 0.2, 0.73, 0.85];
  return (
    <>
      <Sky top="#1f2752" bottom="#5a4f86" />
      <Stage camX={interpolate(t, [0, 20], [0, 100])} layers={[
        { f: 0.05, el: <>{Array.from({ length: 26 }, (_, i) => <Star key={i} x={(i * 313) % 1900 + 20} y={50 + ((i * 173) % 380)} s={0.45 + (i % 3) * 0.2} frame={f} seed={400 + i} />)}</> },
        { f: 0.1, el: <>{fw.map(([s, x, y, c], i) => <Firework key={i} x={x} y={y} t={t - s} color={c} f={f} seed={450 + i * 20} />)}</> },
        { f: 0.4, el: <Hill yLine={790} amp={30} color="#3f4f70" frame={f} seed={401} /> },
        { f: 1, el: <>
          <Hill yLine={880} amp={10} color="#566e5e" frame={f} seed={402} x1={2400} />
          <Tree x={1700} y={895} s={1.5} frame={f} seed={403} season="summer" crown="#6f8f68" />
        </> },
      ]} front={t > 14 ? <Falling kind="confetti" frame={f - 14 * fps} n={40} seed={3} /> : null}>
        <Actors t={t} fps={fps} ground={945} camX={0} cast={[
          { who: 'wifeA', appearAt: 1.6, enter: 'fade', beats: [{ t: 1.6, x: -0.1, walk: true, scale: 0.88 }, { t: 5, x: 0.3, pose: 'wave' }, { t: 7.6, pose: 'heart' }, { t: 11, pose: 'peace' }, { t: 14.5, pose: 'jump' }] },
          { who: 'wifeC', appearAt: 2.2, enter: 'fade', beats: [{ t: 2.2, x: 1.1, walk: true, flip: true, scale: 0.88 }, { t: 5.4, x: 0.63, pose: 'wave2', flip: false }, { t: 7.6, pose: 'open' }, { t: 11, pose: 'heart' }, { t: 14.5, pose: 'jump' }] },
          { who: 'father', enter: 'fade', beats: [{ t: 0, x: 0.42 }, { t: 5.5, pose: 'wave' }, { t: 7.6, pose: 'jump' }, { t: 10, pose: 'shy' }, { t: 12.5, pose: 'open' }, { t: 14.5, pose: 'jump' }] },
          { who: 'mother', enter: 'fade', beats: [{ t: 0, x: 0.52 }, { t: 5.5, pose: 'wave2' }, { t: 7.6, pose: 'open' }, { t: 10, pose: 'heart' }, { t: 14.5, pose: 'jump' }] },
          ...KIDS.map((who, i): Cast => ({ who, appearAt: 0.8 + i * 0.6, enter: 'fade', beats: [{ t: 0.8 + i * 0.6, x: from[i], walk: true, flip: from[i] > 0.5, scale: 0.95 }, { t: 4.2 + i * 0.4, x: to[i], pose: 'wave', flip: false }, { t: 7.6, pose: (['open', 'peace', 'heart', 'open'] as const)[i] }, { t: 11, pose: (['peace', 'wave', 'peace', 'wave2'] as const)[i] }, { t: 14.5, pose: 'jump' }] })),
        ]} />
      </Stage>
    </>
  );
};

// ── 8. 「いつもありがとう」：夜空に手書きで書かれていく。家族みんなでハート ──
const THANKS = 'いつもありがとう';
const Thanks: React.FC<{ t: number; f: number; fps: number }> = ({ t, f, fps }) => {
  const w = interpolate(t, [1.2, 5.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const edge = w * 112;
  const mask = `linear-gradient(90deg, #000 ${edge - 12}%, transparent ${edge}%)`;
  const order: Who[] = ['childA', 'childB', 'father', 'mother', 'childC', 'childD'];
  return (
    <>
      <Sky top="#1f2752" bottom="#54497e" />
      <Stage camX={interpolate(t, [0, 16], [0, 80])} layers={[
        { f: 0.05, el: <>{Array.from({ length: 30 }, (_, i) => <Star key={i} x={(i * 331) % 1900 + 20} y={40 + ((i * 157) % 560)} s={0.4 + (i % 3) * 0.18} frame={f} seed={600 + i} />)}</> },
        { f: 0.4, el: <Hill yLine={860} amp={26} color="#3f4f70" frame={f} seed={601} /> },
        { f: 1, el: <Hill yLine={930} amp={8} color="#566e5e" frame={f} seed={602} x1={2400} /> },
      ]} front={<>
        {/* 書き終わったら下に手描きの線 */}
        <Rough frame={f} seed={610} draw={dr(t, 5.2, 1)} stroke="#f6d9a0" sw={4} shape={{ t: 'curve', pts: [[560, 470], [900, 488], [1250, 478], [1380, 468]] }} />
        {t > 6 ? <g opacity={interpolate(t, [6, 7], [0, 1], { extrapolateRight: 'clamp' })}><Falling kind="heart" frame={f} n={22} seed={11} /></g> : null}
      </>}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: FONT, fontSize: 176, color: '#fff6dc', letterSpacing: '0.06em',
          textShadow: '0 0 18px rgba(255,220,150,.55), 0 3px 4px rgba(20,15,40,.5)', WebkitMaskImage: mask, maskImage: mask }}>
          {[...THANKS].map((ch, i) => <span key={i} style={{ display: 'inline-block', transform: `translateY(${Math.sin(i * 1.7) * 8}px) rotate(${Math.sin(i * 2.3) * 3}deg)` }}>{ch}</span>)}
        </div>
        <Actors t={t} fps={fps} ground={1000} cast={order.map((who, i): Cast => ({ who, appearAt: 0.3 + Math.abs(i - 2.5) * 0.25, beats: [{ t: 0, x: 0.2 + i * 0.12, scale: 0.85, pose: 'stand' }, { t: 5.6 + i * 0.15, pose: 'heart' }, { t: 10, pose: who === 'father' ? 'shy' : 'heart' }, { t: 12.5, pose: 'jump' }] }))} />
      </Stage>
    </>
  );
};

// offset … 頭の何秒ぶんを飛ばして始めるか（アニメを短くする時に、出だしの歩いてくる所などを省く）
export const Story: React.FC<{ id: StoryId; offset?: number }> = ({ id, offset = 0 }) => {
  const fr = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const frame = fr + Math.round(offset * fps);
  const t = frame / fps;
  const p = { t, f: frame, fps };
  switch (id) {
    case 'opening': return <Opening {...p} />;
    case 'meeting': return <Meeting {...p} />;
    case 'births': return <Births {...p} />;
    case 'growing': return <Growing {...p} dur={durationInFrames / fps} />;
    case 'work': return <Work {...p} />;
    case 'departures': return <Departures {...p} />;
    case 'finale': return <Finale {...p} />;
    case 'thanks': return <Thanks {...p} />;
    default: return null;
  }
};

// エンディング（写真のモザイクの前で、みんなで手をふる）
export const EndingCast: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const order: Who[] = ['childB', 'wifeA', 'childA', 'father', 'mother', 'childC', 'wifeC', 'childD'];
  return (
    <Actors t={t} fps={fps} ground={1050} cast={order.map((who, i): Cast => ({ who, appearAt: 2 + i * 0.2, beats: [{ t: 0, x: 0.13 + i * 0.105, scale: who.startsWith('wife') ? 0.62 : 0.7, pose: i % 2 ? 'wave2' : 'wave' }, { t: 12, pose: 'heart' }] }))} />
  );
};
