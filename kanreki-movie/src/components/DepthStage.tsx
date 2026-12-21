import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import React, { useEffect, useMemo, useState } from 'react';
import { continueRender, delayRender, interpolate, staticFile, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { HEIGHT, WIDTH } from '../timeline';

// 写真＋奥行きマップ → 細かい網目の板を奥行きに合わせて凸凹させる（2.5D）
const vert = /* glsl */ `
uniform sampler2D depthMap; uniform float amp; varying vec2 vUv; varying float vD;
void main(){ vUv = uv; float d = texture2D(depthMap, uv).r; vD = d;
  // 縁の近くは平らに（写真の輪郭が波打たないように）
  float edge = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x) * smoothstep(0.0, 0.08, uv.y) * smoothstep(1.0, 0.92, uv.y);
  vec3 p = position; p.z += (d - 0.5) * amp * edge;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const frag = /* glsl */ `
uniform sampler2D map; uniform float opacity; uniform float sepia; uniform float glow; varying vec2 vUv; varying float vD;
void main(){ vec3 c = texture2D(map, vUv).rgb;
  vec3 s = vec3(dot(c, vec3(0.393,0.769,0.189)), dot(c, vec3(0.349,0.686,0.168)), dot(c, vec3(0.272,0.534,0.131)));
  c = mix(c, min(s, vec3(1.0)), sepia);
  c += glow * vD * vec3(0.10, 0.08, 0.04); // 手前ほど少し明るく
  gl_FragColor = vec4(c, opacity); }`;

export type DepthItem = { src: string; depth: string; aspect: number };

const useTextures = (paths: string[]) => {
  const [tex, setTex] = useState<Record<string, THREE.Texture>>({});
  const key = paths.join('|');
  const [handle] = useState(() => delayRender(`textures ${key}`));
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    Promise.all(paths.map((p) => loader.loadAsync(staticFile(p)).then((t) => [p, t] as const)))
      .then((entries) => { setTex(Object.fromEntries(entries)); continueRender(handle); })
      .catch((e) => { console.error(e); continueRender(handle); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return tex;
};

const DepthMesh: React.FC<{ item: DepthItem; tex: Record<string, THREE.Texture>; opacity: number; h: number; amp: number; sepia: number; frame: boolean; spin: number; lift: number }> = ({ item, tex, opacity, h, amp, sepia, frame, spin, lift }) => {
  const uniforms = useMemo(() => ({ map: { value: null as THREE.Texture | null }, depthMap: { value: null as THREE.Texture | null }, amp: { value: amp }, opacity: { value: 1 }, sepia: { value: 0 }, glow: { value: 1 } }), [amp]);
  uniforms.map.value = tex[item.src] ?? null;
  uniforms.depthMap.value = tex[item.depth] ?? null;
  uniforms.opacity.value = opacity;
  uniforms.sepia.value = sepia;
  if (!uniforms.map.value || !uniforms.depthMap.value) return null;
  const w = h * item.aspect;
  return (
    <group rotation={[0, spin, 0]} position={[0, lift, 0]}>
      {frame ? (
        <mesh position={[0, -h * 0.02, -amp * 0.55]}>
          <planeGeometry args={[w + h * 0.03, h * 1.03]} />
          <meshBasicMaterial color="#fffdf7" transparent opacity={opacity} />
        </mesh>
      ) : null}
      <mesh>
        <planeGeometry args={[w, h, 220, Math.round(220 / item.aspect)]} />
        <shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent />
      </mesh>
    </group>
  );
};

// 1カットの中で写真を順番に見せる。カメラはゆっくり横移動＋前進して、奥行きのずれを見せる
export const DepthStage: React.FC<{ items: DepthItem[]; frame: number; dur: number; fullBleed?: boolean; fit?: boolean; dir?: number; sepia?: number }> = ({ items, frame, dur, fullBleed, fit, dir: dirIn, sepia = 0 }) => {
  const { fps } = useVideoConfig();
  const tex = useTextures(items.flatMap((i) => [i.src, i.depth]));
  const t = frame / fps;
  const seg = dur / items.length;
  const idx = Math.min(items.length - 1, Math.floor(t / seg));
  const local = (t - idx * seg) / seg; // 0→1
  const dir = dirIn ?? (idx % 2 ? -1 : 1);
  const camX = interpolate(local, [0, 1], fit ? [-0.18, 0.18] : [-0.32, 0.32]) * dir;
  const camZ = interpolate(local, [0, 1], fit ? [2.32, 2.16] : [2.35, 1.95]);
  const camY = fullBleed || fit ? 0 : 0.12;
  // fit: 画面いっぱい（1780×960px の枠に収まる大きさ）。距離2.3で 1080px ≒ 1.674 単位
  const unit = (2 * 2.3 * Math.tan((20 * Math.PI) / 180)) / 1080;
  const fitH = (a: number) => Math.min(960, 1780 / a) * unit;
  const h = fullBleed ? 2.5 : 0.86;
  const fade = 0.35 / seg;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <ThreeCanvas linear flat width={WIDTH} height={HEIGHT} camera={{ fov: 40, position: [camX, camY, camZ], near: 0.1, far: 20 }}
        onCreated={({ camera }) => camera.lookAt(0, 0.08, 0)}>
        <CameraRig x={camX} y={camY} z={camZ} />
        {items.map((it, i) => {
          if (Math.abs(i - idx) > 1) return null;
          const lt = (t - i * seg) / seg;
          const op = i === idx ? Math.min(1, interpolate(lt, [0, fade], [i === 0 ? 1 : 0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })) : i === idx - 1 ? interpolate(lt, [1, 1 + fade * 0.6], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
          if (op <= 0.001) return null;
          return <DepthMesh key={it.src} item={it} tex={tex} opacity={op} h={fit ? fitH(it.aspect) : h} amp={fullBleed ? 0.5 : fit ? 0.42 : 0.32} sepia={sepia} frame={!fullBleed} lift={fit ? 0 : 0.17} spin={fullBleed ? 0 : interpolate(lt, [0, 1], fit ? [0.07, -0.07] : [0.12, -0.12]) * dir} />;
        })}
      </ThreeCanvas>
    </div>
  );
};

// カメラを毎フレーム指定の位置へ（Remotion はフレームごとに描き直すので位置を直接与える）
const CameraRig: React.FC<{ x: number; y: number; z: number }> = ({ x, y, z }) => {
  const { camera } = useThree();
  camera.position.set(x, y, z);
  camera.lookAt(0, y * 0.6, 0);
  return null;
};
