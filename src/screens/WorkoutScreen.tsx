import { useMemo, useState, useEffect } from 'react';
import type { WorkoutDay } from '../data/workouts';
import { getExercise } from '../data/workouts';
import {
  startSession,
  updateSession,
  completeSession,
  getActiveSession,
  type WorkoutSession,
  type LoggedSet
} from '../lib/storage';
import { RestTimer } from '../components/RestTimer';
import { AnimatedExerciseImage } from '../components/AnimatedExerciseImage';
import { fireComicBurst } from '../components/ComicBurst';
import { haptic } from '../lib/haptics';
import { getStoredTheme } from '../lib/theme';

type Props = {
  day: WorkoutDay;
  onExit: () => void;
};

// Per-day light pastel theme.
const ACCENT: Record<
  WorkoutDay['accent'],
  {
    bg: string;
    chip: string;
    chipText: string;
    button: string;
    progress: string;
    label: string;
  }
> = {
  orange: {
    bg: 'bg-orange-50',
    chip: 'bg-orange-100',
    chipText: 'text-orange-700',
    button: 'bg-accent-orange',
    progress: 'bg-accent-orange',
    label: 'text-orange-700'
  },
  blue: {
    bg: 'bg-blue-50',
    chip: 'bg-blue-100',
    chipText: 'text-blue-700',
    button: 'bg-accent-blue',
    progress: 'bg-accent-blue',
    label: 'text-blue-700'
  },
  purple: {
    bg: 'bg-purple-50',
    chip: 'bg-purple-100',
    chipText: 'text-purple-700',
    button: 'bg-accent-purple',
    progress: 'bg-accent-purple',
    label: 'text-purple-700'
  }
};

export function WorkoutScreen({ day, onExit }: Readonly<Props>) {
  const theme = ACCENT[day.accent];

  const [session, setSession] = useState<WorkoutSession>(
    () => getActiveSession(day.id) ?? startSession(day)
  );
  const [currentEx, setCurrentEx] = useState(() => {
    const idx = day.exercises.findIndex((scheme) => {
      const sets = session.sets[scheme.exerciseId] ?? [];
      return sets.some((s) => !s.done);
    });
    return Math.max(0, idx);
  });
  const [restSec, setRestSec] = useState<number | null>(null);
  const [showSummary, setShowSummary] = useState(false);

  const scheme = day.exercises[currentEx];
  const ex = getExercise(scheme.exerciseId);

  // Self-heal: if this exercise wasn't in the session yet (e.g. added to the
  // routine after starting today's session), seed its sets now.
  useEffect(() => {
    if (session.sets[scheme.exerciseId]) return;
    const targetReps = parseRepsTarget(scheme.reps);
    const targetWeight = scheme.weight ?? 0;
    const seeded: LoggedSet[] = Array.from({ length: scheme.sets }, () => ({
      weight: targetWeight,
      reps: targetReps,
      done: false
    }));
    const updated: WorkoutSession = {
      ...session,
      sets: { ...session.sets, [scheme.exerciseId]: seeded }
    };
    setSession(updated);
    updateSession(updated);
  }, [scheme.exerciseId, scheme.sets, scheme.reps, scheme.weight, session]);

  const sets = session.sets[scheme.exerciseId] ?? [];
  const exDone = sets.length > 0 && sets.every((s) => s.done);

  const totalSets = useMemo(
    () => Object.values(session.sets).flat().length,
    [session]
  );
  const doneSets = useMemo(
    () => Object.values(session.sets).flat().filter((s) => s.done).length,
    [session]
  );
  const progress = totalSets ? doneSets / totalSets : 0;
  const allDone = doneSets === totalSets && totalSets > 0;

  // Auto-advance to next exercise when current is done
  useEffect(() => {
    if (exDone && !allDone) {
      const timeout = setTimeout(() => {
        const nextIdx = day.exercises.findIndex((s, i) => {
          if (i <= currentEx) return false;
          const sts = session.sets[s.exerciseId] ?? [];
          return sts.some((x) => !x.done);
        });
        if (nextIdx >= 0) setCurrentEx(nextIdx);
      }, 800);
      return () => clearTimeout(timeout);
    }
  }, [exDone, allDone, currentEx, day.exercises, session.sets]);

  const updateSet = (idx: number, next: LoggedSet) => {
    const updated: WorkoutSession = {
      ...session,
      sets: {
        ...session.sets,
        [scheme.exerciseId]: (session.sets[scheme.exerciseId] ?? []).map((s, i) =>
          i === idx ? next : s
        )
      }
    };
    setSession(updated);
    updateSession(updated);
  };

  const markSetDone = (idx: number) => {
    const cur = sets[idx];
    if (!cur || cur.done) return;
    updateSet(idx, { ...cur, done: true });
    setRestSec(scheme.restSec);
    haptic.medium();
    if (getStoredTheme() === 'comic') fireComicBurst();
  };

  const finish = () => {
    completeSession(session.id);
    setShowSummary(true);
    haptic.success();
    if (getStoredTheme() === 'comic') {
      fireComicBurst({ text: 'VICTORY!', x: 50, y: 35 });
      window.setTimeout(() => fireComicBurst({ text: 'KAPOW!', x: 30, y: 60 }), 180);
      window.setTimeout(() => fireComicBurst({ text: 'BAM!', x: 70, y: 55 }), 360);
    }
  };

  const handleClose = () => {
    if (doneSets > 0 && !session.completedAt) {
      const ok = globalThis.confirm(
        'Exit workout? Your progress is saved but the session won\u2019t count as completed.'
      );
      if (!ok) return;
    }
    onExit();
  };

  const goNext = () => {
    if (currentEx < day.exercises.length - 1) setCurrentEx(currentEx + 1);
  };
  const goPrev = () => {
    if (currentEx > 0) setCurrentEx(currentEx - 1);
  };

  const targetWeight = scheme.weight ?? sets[0]?.weight ?? 0;
  const targetReps = scheme.reps;

  if (!ex) {
    return (
      <div className={`fixed inset-0 ${theme.bg} flex flex-col items-center justify-center px-6 text-center safe-top safe-bottom`}>
        <div className="text-5xl mb-3">🤔</div>
        <div className="font-display font-bold text-xl text-ink mb-1">Exercise not found</div>
        <div className="text-ink-muted text-sm mb-6">"{scheme.exerciseId}" isn't in the catalog.</div>
        <button onClick={onExit} className="tap no-select bg-brand text-white font-bold px-5 py-3 rounded-2xl shadow-edge">
          Back home
        </button>
      </div>
    );
  }

  if (showSummary) {
    return (
      <CompletionScreen
        day={day}
        session={session}
        theme={theme}
        onExit={onExit}
      />
    );
  }

  return (
    <div className={`fixed inset-0 ${theme.bg} flex flex-col overflow-hidden`}>
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-md mx-auto safe-top safe-bottom px-4 pt-3 pb-4">
          {/* Top bar: close + arrows */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleClose}
              className="tap no-select w-10 h-10 rounded-2xl bg-white border border-line shadow-card flex items-center justify-center text-ink"
              aria-label="Close"
            >
              ←
            </button>
            <div className="flex-1 min-w-0 px-1">
              <div className={`text-xs font-extrabold uppercase tracking-wider ${theme.label} truncate`}>
                {day.emoji} {day.title} · {currentEx + 1}/{day.exercises.length}
              </div>
              <div className="text-ink-muted text-xs truncate">{day.subtitle}</div>
            </div>
            <button
              onClick={goPrev}
              disabled={currentEx === 0}
              className={`tap no-select w-10 h-10 rounded-2xl flex items-center justify-center text-xl font-bold border ${
                currentEx === 0
                  ? 'text-ink-muted/30 border-line bg-white/50'
                  : 'bg-white text-ink border-line shadow-card active:scale-95'
              }`}
              aria-label="Previous exercise"
            >
              ‹
            </button>
            <button
              onClick={goNext}
              disabled={currentEx === day.exercises.length - 1}
              className={`tap no-select w-10 h-10 rounded-2xl flex items-center justify-center text-xl font-bold border ${
                currentEx === day.exercises.length - 1
                  ? 'text-ink-muted/30 border-line bg-white/50'
                  : 'bg-white text-ink border-line shadow-card active:scale-95'
              }`}
              aria-label="Next exercise"
            >
              ›
            </button>
          </div>

          {/* Progress bar */}
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 h-2 bg-white border border-line rounded-full overflow-hidden">
              <div
                className={`h-full ${theme.progress} transition-all duration-500 rounded-full`}
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <div className="text-[11px] font-bold tabular-nums text-ink-muted">
              {doneSets}/{totalSets}
            </div>
          </div>

          {/* Exercise dot pager */}
          <div className="mt-3 flex justify-center gap-1.5">
            {day.exercises.map((s, i) => {
              const sts = session.sets[s.exerciseId] ?? [];
              const done = sts.length > 0 && sts.every((x) => x.done);
              let dotClass: string;
              if (i === currentEx) dotClass = `w-6 ${theme.progress}`;
              else if (done) dotClass = `w-2 ${theme.progress} opacity-60`;
              else dotClass = 'w-2 bg-ink-muted/30';
              return (
                <button
                  key={`${s.exerciseId}-${i}`}
                  onClick={() => setCurrentEx(i)}
                  className={`tap no-select h-2 rounded-full transition-all ${dotClass}`}
                  aria-label={`Exercise ${i + 1}`}
                />
              );
            })}
          </div>

          {/* Single unified card */}
          <div className="mt-4 rounded-3xl bg-white border border-line shadow-card overflow-hidden">
            {/* Image */}
            <div className={theme.bg}>
              <AnimatedExerciseImage
                slug={ex.imageSlug}
                alt={ex.name}
                fit="contain"
                className="w-full h-56"
              />
            </div>

            {/* Title */}
            <div className="px-5 pt-4 pb-3 border-b border-line">
              <span className={`inline-block text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${theme.chip} ${theme.chipText} mb-1.5`}>
                {ex.primary}
              </span>
              <h2 className="font-display font-extrabold text-xl text-ink leading-tight">
                {ex.name}
              </h2>
              <p className="text-ink-soft text-sm mt-1 leading-snug">{ex.cue}</p>
            </div>

            {/* Stat row */}
            <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
              <StatCell label="Weight" value={targetWeight > 0 ? `${targetWeight}` : '—'} unit={targetWeight > 0 ? 'lb' : ''} />
              <StatCell label="Reps" value={targetReps} />
              <StatCell label="Rest" value={`${scheme.restSec}`} unit="s" />
            </div>

            {/* Sets list */}
            <div className="p-3 space-y-2">
              {sets.map((s, i) => (
                <button
                  key={`${scheme.exerciseId}-set-${i}`}
                  onClick={() => markSetDone(i)}
                  disabled={s.done}
                  className={`tap no-select w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-left transition-all border ${
                    s.done
                      ? `${theme.button} text-white border-transparent`
                      : 'bg-surface-sunken text-ink border-line active:scale-[0.98]'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-sm ${
                      s.done ? 'bg-white/20 text-white' : `${theme.chip} ${theme.chipText}`
                    }`}
                  >
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-base leading-tight">
                      {targetWeight > 0 ? `${targetWeight} lb` : 'Bodyweight'} × {targetReps}
                    </div>
                    <div className={`text-xs ${s.done ? 'text-white/80' : 'text-ink-muted'}`}>
                      {s.done ? 'Done' : 'Tap when finished'}
                    </div>
                  </div>
                  <div className={`text-xl font-bold ${s.done ? 'text-white' : 'text-ink-muted'}`}>
                    {s.done ? '✓' : '○'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Finish CTA — always visible */}
          <button
            onClick={finish}
            className={`tap no-select mt-5 w-full font-display font-extrabold text-xl py-5 rounded-3xl shadow-edge active:translate-y-[2px] active:shadow-none transition-colors ${
              allDone
                ? 'bg-brand text-white animate-pop'
                : 'bg-ink text-white'
            }`}
          >
            {allDone ? 'Finish workout 🎉' : `Finish early (${doneSets}/${totalSets} sets)`}
          </button>
        </div>
      </div>

      {restSec !== null && (
        <RestTimer
          seconds={restSec}
          onDone={() => setRestSec(null)}
          onCancel={() => setRestSec(null)}
        />
      )}
    </div>
  );
}

function parseRepsTarget(reps: string): number {
  const m = /\d+/.exec(reps);
  return m ? Number(m[0]) : 0;
}

function StatCell({ label, value, unit }: Readonly<{ label: string; value: string; unit?: string }>) {
  return (
    <div className="px-2 py-3 text-center">
      <div className="text-[10px] uppercase tracking-wider text-ink-muted font-bold">{label}</div>
      <div className="mt-1 flex items-baseline justify-center gap-0.5">
        <span className="font-display font-extrabold text-xl text-ink leading-none">{value}</span>
        {unit && <span className="text-ink-muted text-xs">{unit}</span>}
      </div>
    </div>
  );
}

type Theme = {
  bg: string;
  chip: string;
  chipText: string;
  button: string;
  progress: string;
  label: string;
};

function CompletionScreen({
  day,
  session,
  theme,
  onExit
}: Readonly<{ day: WorkoutDay; session: WorkoutSession; theme: Theme; onExit: () => void }>) {
  const allSets = Object.values(session.sets).flat();
  const totalSets = allSets.length;
  const doneSets = allSets.filter((s) => s.done).length;
  const totalVolume = allSets.reduce(
    (acc, s) => acc + (s.done ? s.weight * s.reps : 0),
    0
  );
  const startedAt = new Date(session.startedAt);
  const finishedAt = new Date(session.completedAt ?? Date.now());
  const durationMin = Math.max(1, Math.round((finishedAt.getTime() - startedAt.getTime()) / 60000));

  return (
    <div className={`fixed inset-0 ${theme.bg} flex flex-col overflow-y-auto`}>
      <div className="flex-1 max-w-md w-full mx-auto safe-top safe-bottom px-5 pt-10 pb-6 flex flex-col items-center text-center">
        <div className="text-7xl mb-3 animate-pop">🎉</div>
        <div className={`text-xs font-extrabold uppercase tracking-wider ${theme.label}`}>
          {day.emoji} {day.title} · {day.subtitle}
        </div>
        <h1 className="font-display font-extrabold text-3xl text-ink mt-1">
          Workout complete!
        </h1>
        <div className="mt-3 ink-stamp text-base">Crushed it!</div>
        <p className="text-ink-soft text-sm mt-2 max-w-xs">
          {doneSets === totalSets
            ? 'Clean sweep — every set logged. Nice work.'
            : `${doneSets} of ${totalSets} sets logged. Great effort.`}
        </p>

        <div className="mt-8 grid grid-cols-3 gap-3 w-full">
          <SummaryStat emoji="⏱️" label="Time" value={`${durationMin}`} unit="min" />
          <SummaryStat emoji="✅" label="Sets" value={`${doneSets}`} unit={`/${totalSets}`} />
          <SummaryStat
            emoji="🏋️"
            label="Volume"
            value={totalVolume > 0 ? totalVolume.toLocaleString() : '—'}
            unit={totalVolume > 0 ? 'lb' : ''}
          />
        </div>

        <button
          onClick={onExit}
          className="tap no-select mt-10 w-full bg-brand text-white font-display font-extrabold text-xl py-5 rounded-3xl shadow-edge active:translate-y-[2px] active:shadow-none"
        >
          Back to home →
        </button>
      </div>
    </div>
  );
}

function SummaryStat({
  emoji,
  label,
  value,
  unit
}: Readonly<{ emoji: string; label: string; value: string; unit?: string }>) {
  return (
    <div className="bg-white border border-line shadow-card rounded-2xl px-2 py-4">
      <div className="text-2xl mb-1">{emoji}</div>
      <div className="text-[10px] uppercase tracking-wider text-ink-muted font-bold">{label}</div>
      <div className="mt-0.5 flex items-baseline justify-center gap-0.5">
        <span className="font-display font-extrabold text-lg text-ink leading-none">{value}</span>
        {unit && <span className="text-ink-muted text-xs">{unit}</span>}
      </div>
    </div>
  );
}
