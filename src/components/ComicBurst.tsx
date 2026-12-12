import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Comic-book SFX burst. Renders a single big "POW!" / "BAM!" / "ZAP!" word
 * inside a starburst SVG, scales/rotates in, holds, fades out. Fire via the
 * imperative `fireComicBurst()` helper from anywhere — keeps callers clean.
 *
 * Mount <ComicBurstHost /> once at the app root.
 */

type Burst = {
  id: number;
  text: string;
  color: string;
  rotation: number;
  x: number; // 0..100 (% of viewport)
  y: number; // 0..100
};

type Listener = (b: Burst) => void;
const listeners = new Set<Listener>();
let nextId = 1;

const PALETTE = [
  { fill: '#fbbf24', stroke: '#000' }, // yellow
  { fill: '#ef4444', stroke: '#000' }, // red
  { fill: '#3b82f6', stroke: '#000' }, // blue
  { fill: '#22c55e', stroke: '#000' }  // green
];

const WORDS = ['POW!', 'BAM!', 'BOOM!', 'ZAP!', 'WHAM!', 'KAPOW!', 'CRASH!', 'SMASH!'];

/** Fire a burst. Pass nothing for a random word; pass `text` to force. */
export function fireComicBurst(opts?: { text?: string; x?: number; y?: number }) {
  const burst: Burst = {
    id: nextId++,
    text: opts?.text ?? WORDS[Math.floor(Math.random() * WORDS.length)],
    color: PALETTE[Math.floor(Math.random() * PALETTE.length)].fill,
    rotation: -18 + Math.random() * 36,
    x: opts?.x ?? 30 + Math.random() * 40,
    y: opts?.y ?? 30 + Math.random() * 30
  };
  listeners.forEach((l) => l(burst));
}

export function ComicBurstHost() {
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    const onBurst: Listener = (b) => {
      setBursts((cur) => [...cur, b]);
      window.setTimeout(() => {
        setBursts((cur) => cur.filter((x) => x.id !== b.id));
      }, 900);
    };
    listeners.add(onBurst);
    return () => {
      listeners.delete(onBurst);
    };
  }, []);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {bursts.map((b) => (
        <BurstNode key={b.id} burst={b} />
      ))}
    </div>,
    document.body
  );
}

function BurstNode({ burst }: { burst: Burst }) {
  return (
    <div
      className="absolute"
      style={{
        left: `${burst.x}%`,
        top: `${burst.y}%`,
        transform: `translate(-50%, -50%) rotate(${burst.rotation}deg)`,
        animation: 'comicBurstIn 900ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
      }}
    >
      <svg width="220" height="220" viewBox="0 0 220 220">
        {/* Starburst polygon — 16 spikes */}
        <polygon
          points={starburstPoints(110, 110, 105, 70, 16)}
          fill={burst.color}
          stroke="#000"
          strokeWidth="4"
          strokeLinejoin="miter"
        />
        {/* Inner ring for depth */}
        <polygon
          points={starburstPoints(110, 110, 92, 60, 16)}
          fill="none"
          stroke="#000"
          strokeWidth="2"
          opacity="0.35"
        />
        <text
          x="110"
          y="125"
          textAnchor="middle"
          fontFamily="'Bangers', 'Impact', 'Arial Black', sans-serif"
          fontSize="48"
          fontWeight="900"
          fill="#000"
          letterSpacing="3"
          style={{
            paintOrder: 'stroke',
            stroke: '#fff',
            strokeWidth: 4,
            strokeLinejoin: 'round'
          }}
        >
          {burst.text}
        </text>
      </svg>
    </div>
  );
}

function starburstPoints(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  spikes: number
): string {
  const pts: string[] = [];
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = i * step - Math.PI / 2;
    pts.push(`${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`);
  }
  return pts.join(' ');
}
