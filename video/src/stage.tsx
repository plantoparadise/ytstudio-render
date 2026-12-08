import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Theme, hexA } from './theme';

/** Documentary stage: near-black base, slow drifting grid, ONE accent glow, grain, vignette. */
export const Stage: React.FC<{ t: Theme; seed: number; children?: React.ReactNode }> = ({ t, seed, children }) => {
  const f = useCurrentFrame();
  const gx = 30 + 40 * (Math.sin(seed * 1.7) * 0.5 + 0.5); // glow position varies per scene
  const gy = 25 + 50 * (Math.sin(seed * 2.3) * 0.5 + 0.5);
  const drift = (f * 0.15) % 80;
  return (
    <AbsoluteFill style={{ background: t.bg, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: -200, background: `radial-gradient(900px 700px at ${gx}% ${gy}%, ${hexA(t.accent, 0.13)}, transparent 70%)` }} />
      <div style={{ position: 'absolute', inset: -80, transform: `translate(${-drift}px, ${-drift * 0.5}px)`, opacity: 0.5,
        backgroundImage: `linear-gradient(${hexA('#ffffff', 0.035)} 1px, transparent 1px), linear-gradient(90deg, ${hexA('#ffffff', 0.035)} 1px, transparent 1px)`,
        backgroundSize: '80px 80px',
        WebkitMaskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 75%)', maskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 75%)' }} />
      {children}
      <Grain />
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 260px 60px rgba(0,0,0,0.85)', pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ o?: number }> = ({ o = 0.07 }) => {
  const f = useCurrentFrame();
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: o, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
      <filter id={`g${Math.floor(f / 2) % 4}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(f / 2) % 4} /></filter>
      <rect width="100%" height="100%" filter={`url(#g${Math.floor(f / 2) % 4})`} />
    </svg>
  );
};
