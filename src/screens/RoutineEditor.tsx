import { useState } from 'react';
import { DAY_META_BY_ID, getExercise, type DayId, type SetScheme } from '../data/workouts';
import { getRoutine, saveRoutineDay, resetRoutineDay } from '../lib/storage';
import { AnimatedExerciseImage } from '../components/AnimatedExerciseImage';
import { ExercisePicker } from './ExercisePicker';

type Props = {
  initialDay?: DayId;
  onExit: () => void;
};

const ACCENT_LABEL: Record<DayId, string> = {
  push: 'text-orange-700',
  pull: 'text-blue-700',
  legs: 'text-purple-700'
};
const ACCENT_BG: Record<DayId, string> = {
  push: 'bg-orange-50',
  pull: 'bg-blue-50',
  legs: 'bg-purple-50'
};

export function RoutineEditor({ initialDay = 'push', onExit }: Props) {
  const [activeDay, setActiveDay] = useState<DayId>(initialDay);
  // Local working copy of the active day's exercises. Saved on every change.
  const [exercises, setExercises] = useState<SetScheme[]>(() => getRoutine()[initialDay].slice());
  const [picking, setPicking] = useState(false);

  const switchDay = (id: DayId) => {
    setActiveDay(id);
    setExercises(getRoutine()[id].slice());
  };

  const persist = (next: SetScheme[]) => {
    setExercises(next);
    saveRoutineDay(activeDay, next);
  };

  const updateScheme = (idx: number, patch: Partial<SetScheme>) => {
    const next = exercises.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    persist(next);
  };

  const remove = (idx: number) => {
    const next = exercises.filter((_, i) => i !== idx);
    persist(next);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= exercises.length) return;
    const next = exercises.slice();
    [next[idx], next[target]] = [next[target], next[idx]];
    persist(next);
  };

  const addExercises = (ids: string[]) => {
    const additions: SetScheme[] = ids.map((id) => ({
      exerciseId: id,
      sets: 3,
      reps: '8–10',
      restSec: 90,
      weight: 0
    }));
    persist([...exercises, ...additions]);
    setPicking(false);
  };

  const reset = () => {
    if (!window.confirm('Reset this day to the default plan? You will lose your changes.')) return;
    resetRoutineDay(activeDay);
    setExercises(getRoutine()[activeDay].slice());
  };

  if (picking) {
    return (
      <ExercisePicker
        existingIds={exercises.map((e) => e.exerciseId)}
        onCancel={() => setPicking(false)}
        onConfirm={addExercises}
        title={`Add to ${DAY_META_BY_ID[activeDay].title}`}
      />
    );
  }

  const meta = DAY_META_BY_ID[activeDay];

  return (
    <div className={`min-h-full ${ACCENT_BG[activeDay]}`}>
      <div className="safe-top px-4 pt-3 pb-28 max-w-md mx-auto">
        {/* Top bar */}
        <div className="flex items-center gap-3">
          <button
            onClick={onExit}
            className="tap no-select w-10 h-10 rounded-2xl bg-white border border-line shadow-card flex items-center justify-center text-ink"
            aria-label="Back"
          >
            ←
          </button>
          <div className="flex-1 min-w-0">
            <div className={`text-xs font-extrabold uppercase tracking-wider ${ACCENT_LABEL[activeDay]}`}>
              My Routine
            </div>
            <div className="font-display font-extrabold text-xl text-ink leading-tight">
              Edit your plan
            </div>
          </div>
          <button
            onClick={reset}
            className="tap no-select text-xs font-bold text-ink-muted bg-white border border-line rounded-xl px-2.5 py-2"
          >
            Reset
          </button>
        </div>

        {/* Day tabs */}
        <div className="mt-4 grid grid-cols-3 gap-2 bg-white border border-line rounded-2xl p-1">
          {(['push', 'pull', 'legs'] as DayId[]).map((id) => {
            const m = DAY_META_BY_ID[id];
            const active = id === activeDay;
            return (
              <button
                key={id}
                onClick={() => switchDay(id)}
                className={`tap no-select py-2 rounded-xl font-bold text-sm transition-all ${
                  active ? 'bg-ink text-white' : 'text-ink-muted'
                }`}
              >
                {m.emoji} {m.title}
              </button>
            );
          })}
        </div>

        {/* Day header */}
        <div className="mt-5 mb-2 flex items-baseline justify-between">
          <div>
            <div className="font-display font-extrabold text-2xl text-ink">{meta.title}</div>
            <div className="text-ink-muted text-sm">{meta.subtitle}</div>
          </div>
          <div className="text-ink-muted text-sm font-bold">
            {exercises.length} {exercises.length === 1 ? 'exercise' : 'exercises'}
          </div>
        </div>

        {/* Exercise list */}
        <div className="space-y-3">
          {exercises.length === 0 ? (
            <div className="bg-white border border-dashed border-line rounded-3xl p-8 text-center">
              <div className="text-4xl mb-2">🤷</div>
              <div className="font-display font-bold text-ink">No exercises yet</div>
              <div className="text-ink-muted text-sm mt-1">Tap "+ Add exercise" to start.</div>
            </div>
          ) : (
            exercises.map((scheme, idx) => {
              const ex = getExercise(scheme.exerciseId);
              return (
                <div
                  key={`${scheme.exerciseId}-${idx}`}
                  className="bg-white rounded-2xl border border-line shadow-card overflow-hidden"
                >
                  <div className="flex items-center gap-3 p-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-surface-sunken shrink-0">
                      {ex ? (
                        <AnimatedExerciseImage
                          slug={ex.imageSlug}
                          alt={ex.name}
                          intervalMs={0}
                          fit="cover"
                          className="w-full h-full"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">🏋️</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-display font-bold text-ink leading-tight truncate">
                        {ex?.name ?? scheme.exerciseId}
                      </div>
                      <div className="text-ink-muted text-xs">{ex?.primary ?? '—'}</div>
                    </div>
                    <button
                      onClick={() => remove(idx)}
                      className="tap no-select w-8 h-8 rounded-lg text-ink-muted text-lg flex items-center justify-center"
                      aria-label="Remove"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Scheme inputs */}
                  <div className="px-3 pb-3 grid grid-cols-2 gap-2">
                    <NumField
                      label="Weight (lb)"
                      value={scheme.weight ?? 0}
                      step={2.5}
                      onChange={(v) => updateScheme(idx, { weight: Math.max(0, v) })}
                    />
                    <NumField
                      label="Sets"
                      value={scheme.sets}
                      onChange={(v) => updateScheme(idx, { sets: Math.max(1, Math.min(10, v)) })}
                    />
                    <TextField
                      label="Reps"
                      value={scheme.reps}
                      onChange={(v) => updateScheme(idx, { reps: v })}
                    />
                    <NumField
                      label="Rest (s)"
                      value={scheme.restSec}
                      step={15}
                      onChange={(v) => updateScheme(idx, { restSec: Math.max(0, v) })}
                    />
                  </div>

                  {/* Move buttons */}
                  <div className="px-3 pb-3 flex gap-2">
                    <button
                      onClick={() => move(idx, -1)}
                      disabled={idx === 0}
                      className={`tap no-select flex-1 h-9 rounded-xl text-sm font-bold border ${
                        idx === 0 ? 'text-ink-muted/30 border-line' : 'text-ink border-line bg-surface-sunken'
                      }`}
                    >
                      ↑ Move up
                    </button>
                    <button
                      onClick={() => move(idx, 1)}
                      disabled={idx === exercises.length - 1}
                      className={`tap no-select flex-1 h-9 rounded-xl text-sm font-bold border ${
                        idx === exercises.length - 1
                          ? 'text-ink-muted/30 border-line'
                          : 'text-ink border-line bg-surface-sunken'
                      }`}
                    >
                      ↓ Move down
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Sticky add button */}
      <div className="fixed left-0 right-0 bottom-0 safe-bottom bg-white/80 backdrop-blur border-t border-line px-4 pt-3 pb-3">
        <button
          onClick={() => setPicking(true)}
          className="tap no-select w-full py-4 rounded-2xl bg-brand text-white font-display font-extrabold text-lg shadow-edge active:translate-y-[2px] active:shadow-none"
        >
          + Add exercise
        </button>
      </div>
    </div>
  );
}

function NumField({
  label,
  value,
  step = 1,
  onChange
}: {
  label: string;
  value: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <div className="text-[10px] uppercase tracking-wider text-ink-muted font-bold mb-1">{label}</div>
      <input
        type="number"
        inputMode="numeric"
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="w-full bg-surface-sunken border border-line rounded-xl h-10 px-2 text-center font-display font-bold text-ink outline-none focus:ring-2 focus:ring-brand/30"
      />
    </label>
  );
}

function TextField({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <div className="text-[10px] uppercase tracking-wider text-ink-muted font-bold mb-1">{label}</div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-surface-sunken border border-line rounded-xl h-10 px-2 text-center font-display font-bold text-ink outline-none focus:ring-2 focus:ring-brand/30"
      />
    </label>
  );
}
