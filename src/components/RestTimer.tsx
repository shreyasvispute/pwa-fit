import { useEffect, useRef, useState } from 'react';
import { haptic } from '../lib/haptics';

type Props = {
  seconds: number;
  onDone: () => void;
  onCancel: () => void;
};

export function RestTimer({ seconds, onDone, onCancel }: Props) {
  const [remaining, setRemaining] = useState(seconds);
  const total = useRef(seconds);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          window.clearInterval(id);
          haptic.warning();
          onDone();
          return 0;
        }
        if (r <= 4) haptic.light(); // 3-2-1 countdown ticks
        return r - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [onDone]);

  const pct = Math.max(0, Math.min(1, remaining / total.current));
  const circumference = 2 * Math.PI * 36;
  const offset = circumference * (1 - pct);
  const isLast = remaining <= 10;

  return (
    <div
      className="fixed left-0 right-0 bottom-0 safe-bottom px-4 z-40 pointer-events-none animate-slideUp"
    >
      <div className="mx-auto max-w-md pointer-events-auto bg-white shadow-card rounded-2xl border border-line flex items-center gap-4 p-3">
        <div className="relative w-20 h-20 shrink-0">
          <svg viewBox="0 0 80 80" className="w-20 h-20 -rotate-90">
            <circle cx="40" cy="40" r="36" fill="none" stroke="#f1f5f9" strokeWidth="6" />
            <circle
              cx="40"
              cy="40"
              r="36"
              fill="none"
              stroke={isLast ? '#f97316' : '#22c55e'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          <div
            className={`absolute inset-0 flex items-center justify-center font-display font-bold text-xl ${isLast ? 'text-accent-orange animate-ringPulse' : 'text-ink'}`}
          >
            {remaining}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs uppercase tracking-wide text-ink-muted font-semibold">Rest</div>
          <div className="text-ink font-medium truncate">Catch your breath</div>
        </div>
        <button
          onClick={onCancel}
          className="tap no-select shrink-0 px-4 py-2 rounded-xl bg-surface-sunken text-ink-soft font-semibold text-sm"
        >
          Skip
        </button>
      </div>
    </div>
  );
}
