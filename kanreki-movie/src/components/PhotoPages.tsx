// 写真のページめくり：1枚どーん／2枚並べ／大1＋小2／プリントを置く／4枚 を混ぜて単調にしない。
// ・1ページの最低時間を決めてある（MIN_SEC）。入りきらない時は写真を間引く（足りない時はゆっくりにする）
// ・似ている写真（src/similar.json の同じグループ）は同じ場面で1枚だけ
// ・写真は切り抜かず、加工もしない（そのまま、なるべく大きく）
import React from 'react';
import { AbsoluteFill, Img, interpolate, random, spring, staticFile } from 'remotion';
import similar from '../similar.json';
import photoSizes from '../photoSizes.json';
import { metaFor } from '../lib';

export type PageKind = 'single' | 'duo' | 'trio' | 'prints' | 'quad';
// 1ページの最低表示秒数（写真の枚数が多いページほど長め）
export const MIN_SEC: Record<PageKind, number> = { single: 3.5, duo: 4.5, trio: 5.5, prints: 5, quad: 6.5 };
const COUNT: Record<PageKind, number> = { single: 1, duo: 2, trio: 3, prints: 2, quad: 4 };
const T = 0.7; // ページ切り替えの秒数
const PAPER = '#f3ebdd';

type Page = { kind: PageKind; srcs: string[]; from: number; to: number; tr: 'push' | 'cover' | 'dip' | 'slideUp' };

const sim = similar as Record<string, string>;
const keyOf = (src: string) => src.split('/').pop()!.slice(4, 12);
const aspectOf = (src: string) => metaFor(src)?.aspect ?? 1.33;

export const dedupe = (srcs: string[]) => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of srcs) {
    const k = keyOf(s);
    const g = sim[k] ?? k;
    if (seen.has(g) || out.includes(s)) continue;
    seen.add(g);
    out.push(s);
  }
  return out;
};

// 並べ方の順番（写真の縦横を見て選ぶ）
// 写真が小さくなりすぎないよう、1ページは最大2枚（3枚・4枚の並べ方は使わない）
const PATTERN: PageKind[] = ['single', 'duo', 'single', 'prints', 'duo', 'single'];
const chunk = (srcs: string[], seed: number): { kind: PageKind; srcs: string[] }[] => {
  const pages: { kind: PageKind; srcs: string[] }[] = [];
  let i = 0, k = seed;
  while (i < srcs.length) {
    const left = srcs.length - i;
    let kind = PATTERN[k++ % PATTERN.length];
    const portrait = (j: number) => i + j < srcs.length && aspectOf(srcs[i + j]) < 0.95;
    if (kind === 'single' && portrait(0) && portrait(1)) kind = 'duo'; // 縦の写真は2枚並べる
    if (kind === 'quad' && left < 4) kind = left >= 3 ? 'trio' : left === 2 ? 'duo' : 'single';
    if (kind === 'trio' && left < 3) kind = left === 2 ? 'duo' : 'single';
    if (kind === 'prints' && left < 2) kind = 'single';
    if (kind === 'duo' && left < 2) kind = 'single';
    pages.push({ kind, srcs: srcs.slice(i, i + COUNT[kind]) });
    i += COUNT[kind];
  }
  return pages;
};

export const planPages = (all: string[], dur: number, seed = 0, keep: Set<string> = new Set()): Page[] => {
  let srcs = dedupe(all);
  let pages = chunk(srcs, seed);
  const need = (ps: typeof pages) => ps.reduce((a, p) => a + MIN_SEC[p.kind], 0);
  // 入りきらない → 均等に間引く
  // 「必ず出す」写真（keep）は間引かない
  while (need(pages) > dur && srcs.length > 1) {
    const cand = srcs.map((s, j) => (keep.has(s) ? -1 : j)).filter((j) => j >= 0);
    if (!cand.length) break;
    const drop = Math.min(cand.length, Math.max(1, Math.round(srcs.length * (1 - dur / need(pages)) * 0.5)));
    const step = cand.length / drop;
    const rm = new Set(Array.from({ length: drop }, (_, j) => cand[Math.floor(j * step + step / 2)]));
    srcs = srcs.filter((_, j) => !rm.has(j));
    pages = chunk(srcs, seed);
  }
  const k = dur / need(pages);
  const trs: Page['tr'][] = ['push', 'cover', 'dip', 'slideUp'];
  let t = 0;
  return pages.map((p, i) => {
    const d = MIN_SEC[p.kind] * k;
    const page = { ...p, from: t, to: t + d, tr: trs[(i + seed) % trs.length] };
    t += d;
    return page;
  });
};

// 写真1枚（白いフチ＋影）。box の中に、切らずに収まる最大の大きさで置く
const Print: React.FC<{ src: string; cx: number; cy: number; bw: number; bh: number; rot?: number; enter: number; from?: 'left' | 'right' | 'up' | 'drop'; zoom: number; sepia: number; border?: number }> = ({ src, cx, cy, bw, bh, rot = 0, enter, from = 'drop', zoom, sepia, border = 14 }) => {
  const a = aspectOf(src);
  let w = bw - border * 2, h = w / a;
  if (h > bh - border * 2) { h = bh - border * 2; w = h * a; }
  // 元の写真より大きくはしない（引き伸ばさない）
  const nat = (photoSizes as Record<string, number[]>)[keyOf(src)];
  if (nat && w > nat[0]) { w = nat[0]; h = w / a; }
  const off = (1 - enter);
  const dx = from === 'left' ? -off * 500 : from === 'right' ? off * 500 : 0;
  const dy = from === 'up' ? off * 400 : from === 'drop' ? -off * 120 : 0;
  const sc = from === 'drop' ? 1 + off * 0.25 : 1;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2 - border, top: cy - h / 2 - border, padding: border, background: '#fffdf8',
      boxShadow: `0 ${10 + off * 30}px ${24 + off * 30}px rgba(60,40,20,.28), 0 2px 4px rgba(60,40,20,.2)`,
      opacity: Math.min(1, enter * 2.5), transform: `translate(${dx}px, ${dy}px) rotate(${rot * (0.4 + 0.6 * enter)}deg) scale(${sc})` }}>
      <div style={{ width: w, height: h, overflow: 'hidden' }}>
        <Img src={staticFile(src)} style={{ width: '100%', height: '100%', display: 'block', transform: `scale(${zoom})`, filter: sepia ? `sepia(${sepia})` : undefined }} />
      </div>
    </div>
  );
};

const PageView: React.FC<{ page: Page; t: number; fps: number; sepia: number; idx: number }> = ({ page, t, fps, sepia, idx }) => {
  const lt = t - page.from + T; // ページ内の時間（入り始め=0）
  const en = (d: number) => spring({ frame: (lt - d) * fps, fps, config: { damping: 16, stiffness: 90 } });
  const p = Math.max(0, Math.min(1, lt / (page.to - page.from + T)));
  const zoom = 1; // 写真は拡大しない（引き伸ばさない）。代わりにページ全体がほんの少し流れる
  const R = (k: string) => random(`pg-${idx}-${k}`) * 2 - 1;
  const s = page.srcs;
  const drift = { transform: `translate(${(p - 0.5) * -24}px, ${(p - 0.5) * -8}px)` };
  if (page.kind === 'single') {
    return (
      <AbsoluteFill style={{ background: PAPER }}>
        <AbsoluteFill style={drift}>
          <Print src={s[0]} cx={960} cy={535} bw={1860} bh={1050} enter={1} zoom={zoom} sepia={sepia} border={12} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  const paper = <AbsoluteFill style={{ background: PAPER }} />;
  if (page.kind === 'duo') {
    return (
      <AbsoluteFill>
        {paper}
        <Print src={s[0]} cx={490} cy={535} bw={930} bh={1030} rot={-1.2 + R('a')} enter={en(0)} from="left" zoom={zoom} sepia={sepia} />
        <Print src={s[1]} cx={1430} cy={545} bw={930} bh={1030} rot={1.2 + R('b')} enter={en(0.45)} from="right" zoom={zoom} sepia={sepia} />
      </AbsoluteFill>
    );
  }
  if (page.kind === 'trio') {
    return (
      <AbsoluteFill>
        {paper}
        <Print src={s[0]} cx={640} cy={540} bw={1220} bh={1040} rot={-0.8} enter={en(0)} from="left" zoom={zoom} sepia={sepia} />
        <Print src={s[1]} cx={1545} cy={285} bw={700} bh={520} rot={1.5} enter={en(0.5)} from="right" zoom={zoom} sepia={sepia} />
        <Print src={s[2]} cx={1545} cy={800} bw={700} bh={520} rot={-1.2} enter={en(0.9)} from="up" zoom={zoom} sepia={sepia} />
      </AbsoluteFill>
    );
  }
  if (page.kind === 'prints') {
    // テーブルに1枚ずつ置いていく感じ
    // 重ねるのは端の少しだけ
    const spots = [[520, 500, -2.5], [1400, 580, 2]];
    return (
      <AbsoluteFill>
        {paper}
        {s.map((src, i) => <Print key={src} src={src} cx={spots[i][0] + R(`x${i}`) * 30} cy={spots[i][1] + R(`y${i}`) * 20} bw={1000} bh={900} rot={spots[i][2] + R(`r${i}`)} enter={en(i * 1.1)} from="drop" zoom={zoom} sepia={sepia} />)}
      </AbsoluteFill>
    );
  }
  // quad
  const cells = [[480, 275], [1440, 275], [480, 805], [1440, 805]];
  return (
    <AbsoluteFill>
      {paper}
      {s.map((src, i) => <Print key={src} src={src} cx={cells[i][0]} cy={cells[i][1]} bw={940} bh={530} rot={R(`q${i}`) * 1.2} enter={en(i * 0.35)} from={i % 2 ? 'right' : 'left'} zoom={zoom} sepia={sepia} />)}
    </AbsoluteFill>
  );
};

export const PhotoPages: React.FC<{ srcs: string[]; dur: number; frame: number; fps: number; sepia?: number; seed?: number; keep?: Set<string> }> = ({ srcs, dur, frame, fps, sepia = 0, seed = 0, keep }) => {
  const pages = React.useMemo(() => planPages(srcs, dur, seed, keep), [srcs, dur, seed, keep]);
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {pages.map((pg, i) => {
        const first = i === 0;
        if (t < pg.from - (first ? 0 : T) || t > pg.to + 0.05) return null;
        const e = first ? 1 : interpolate(t, [pg.from - T, pg.from], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const ee = e * e * (3 - 2 * e);
        const next = pages[i + 1];
        const x = next ? interpolate(t, [pg.to - T, pg.to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
        const xe = x * x * (3 - 2 * x);
        let style: React.CSSProperties = {};
        if (pg.tr === 'push') style = { transform: `translateX(${(1 - ee) * 1920}px)` };
        if (pg.tr === 'cover') style = { transform: `translateX(${(1 - ee) * 1920}px)`, boxShadow: '-30px 0 40px rgba(0,0,0,.25)' };
        if (pg.tr === 'slideUp') style = { transform: `translateY(${(1 - ee) * 1080}px)`, boxShadow: '0 -30px 40px rgba(0,0,0,.25)' };
        if (pg.tr === 'dip') style = { clipPath: `inset(0 ${(1 - ee) * 100}% 0 0)` }; // 左から拭うように（透かして重ねない）
        // 出ていく側：次が push なら一緒に左へ、それ以外は少し沈む
        if (next && x > 0) {
          if (next.tr === 'push') style = { ...style, transform: `translateX(${-xe * 1920}px)` };
          else style = { ...style, filter: `brightness(${1 - xe * 0.3})`, transform: `scale(${1 - xe * 0.04})` };
        }
        return (
          <AbsoluteFill key={i} style={style}>
            <PageView page={pg} t={t} fps={fps} sepia={sepia} idx={i + seed * 100} />
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
