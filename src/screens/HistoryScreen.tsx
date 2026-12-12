import { useMemo, useState } from 'react';
import { getAllSessions, deleteSession, type WorkoutSession } from '../lib/storage';
import { getExercise, DAY_META_BY_ID } from '../data/workouts';

type Props = { onBack: () => void };

export function HistoryScreen({ onBack }: Props) {
  const [sessions, setSessions] = useState<WorkoutSession[]>(() => getAllSessions());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  // Dates that have completed workouts
  const workoutDates = useMemo(() => {
    const dates = new Set<string>();
    for (const s of sessions) {
      if (s.completedAt) dates.add(s.startedAt.slice(0, 10));
    }
    return dates;
  }, [sessions]);

  // Get day type (push/pull/legs) for a date
  const dayTypeForDate = (dateStr: string) => {
    const s = sessions.find(
      (x) => x.startedAt.slice(0, 10) === dateStr && x.completedAt
    );
    return s ? s.dayId : null;
  };

  const filteredSessions = useMemo(() => {
    if (!selectedDate) return sessions;
    return sessions.filter((s) => s.startedAt.slice(0, 10) === selectedDate);
  }, [sessions, selectedDate]);

  const grouped = useMemo(() => {
    const out: Record<string, WorkoutSession[]> = {};
    for (const s of filteredSessions) {
      const key = s.startedAt.slice(0, 10);
      (out[key] ??= []).push(s);
    }
    return out;
  }, [filteredSessions]);

  const remove = (id: string) => {
    if (!confirm('Delete this workout from history?')) return;
    deleteSession(id);
    setSessions(getAllSessions());
  };

  const prevMonth = () => {
    setCalMonth((m) =>
      m.month === 0
        ? { year: m.year - 1, month: 11 }
        : { year: m.year, month: m.month - 1 }
    );
  };
  const nextMonth = () => {
    setCalMonth((m) =>
      m.month === 11
        ? { year: m.year + 1, month: 0 }
        : { year: m.year, month: m.month + 1 }
    );
  };

  return (
    <div className="min-h-full bg-surface-alt">
      <div className="safe-top sticky top-0 z-30 bg-surface-alt/85 backdrop-blur-md">
        <div className="max-w-md mx-auto px-5 py-3 flex items-center gap-3">
          <button
            onClick={onBack}
            className="tap no-select w-10 h-10 rounded-2xl bg-white border border-line shadow-card flex items-center justify-center"
            aria-label="Back"
          >
            ←
          </button>
          <div className="font-display font-bold text-ink text-lg">History</div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-5 pb-12 space-y-6">
        {/* Calendar */}
        <MiniCalendar
          year={calMonth.year}
          month={calMonth.month}
          workoutDates={workoutDates}
          dayTypeForDate={dayTypeForDate}
          selectedDate={selectedDate}
          onSelectDate={(d) => setSelectedDate(d === selectedDate ? null : d)}
          onPrev={prevMonth}
          onNext={nextMonth}
        />

        {selectedDate && (
          <button
            onClick={() => setSelectedDate(null)}
            className="tap no-select text-sm text-brand font-semibold"
          >
            ← Show all workouts
          </button>
        )}

        {filteredSessions.length === 0 && (
          <div className="text-center py-20 text-ink-muted">
            <div className="text-5xl mb-3">📒</div>
            <div className="font-medium">
              {selectedDate ? 'No workouts on this day.' : 'No workouts yet.'}
            </div>
            <div className="text-sm">Your logged sessions will show up here.</div>
          </div>
        )}

        {Object.entries(grouped).map(([date, list]) => (
          <div key={date}>
            <div className="text-xs uppercase tracking-wider text-ink-muted font-bold mb-2">
              {prettyDate(date)}
            </div>
            <div className="space-y-3">
              {list.map((s) => {
                const day = DAY_META_BY_ID[s.dayId];
                const totalSets = Object.values(s.sets).flat().length;
                const doneSets = Object.values(s.sets).flat().filter((x) => x.done).length;
                const totalVolume = Object.values(s.sets)
                  .flat()
                  .reduce((acc, x) => acc + (x.done ? x.weight * x.reps : 0), 0);
                return (
                  <div
                    key={s.id}
                    className="bg-white rounded-2xl border border-line shadow-card overflow-hidden"
                  >
                    <div className="p-4 flex items-start gap-3">
                      <div className="text-3xl">{day?.emoji ?? '🏋️'}</div>
                      <div className="flex-1 min-w-0">
                        <div className="font-display font-bold text-ink">
                          {day?.title} · {day?.subtitle}
                        </div>
                        <div className="text-ink-muted text-xs mt-0.5">
                          {new Date(s.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {s.completedAt ? ' · completed' : ' · in progress'}
                        </div>
                        <div className="mt-2 flex items-center gap-3 text-sm">
                          <Pill label={`${doneSets}/${totalSets} sets`} />
                          <Pill label={`${totalVolume.toLocaleString()} lb total`} accent />
                        </div>
                      </div>
                      <button
                        onClick={() => remove(s.id)}
                        className="tap no-select text-ink-muted text-sm p-1"
                        aria-label="Delete"
                      >
                        ✕
                      </button>
                    </div>
                    <details className="border-t border-line">
                      <summary className="px-4 py-2 text-sm text-ink-soft cursor-pointer no-select">
                        View sets
                      </summary>
                      <div className="px-4 pb-4 space-y-3">
                        {Object.entries(s.sets).map(([exId, sets]) => {
                          const ex = getExercise(exId);
                          return (
                            <div key={exId}>
                              <div className="text-sm font-semibold text-ink">
                                {ex?.name ?? exId}
                              </div>
                              <div className="mt-1 flex flex-wrap gap-1.5">
                                {sets.map((st, i) => (
                                  <span
                                    key={i}
                                    className={`text-xs px-2 py-1 rounded-lg tabular-nums ${
                                      st.done
                                        ? 'bg-brand-soft text-brand-deep'
                                        : 'bg-surface-sunken text-ink-muted'
                                    }`}
                                  >
                                    {st.weight || 0} × {st.reps || 0}
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </details>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Pill({ label, accent }: { label: string; accent?: boolean }) {
  return (
    <span
      className={`px-2 py-0.5 rounded-lg text-xs font-semibold ${
        accent ? 'bg-brand-soft text-brand-deep' : 'bg-surface-sunken text-ink-soft'
      }`}
    >
      {label}
    </span>
  );
}

function prettyDate(iso: string): string {
  const today = new Date().toISOString().slice(0, 10);
  const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (iso === today) return 'Today';
  if (iso === yest) return 'Yesterday';
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
}

const ACCENT_COLORS: Record<string, string> = {
  push: 'bg-accent-orange',
  pull: 'bg-accent-blue',
  legs: 'bg-accent-purple'
};

function MiniCalendar({
  year,
  month,
  workoutDates,
  dayTypeForDate,
  selectedDate,
  onSelectDate,
  onPrev,
  onNext
}: {
  year: number;
  month: number;
  workoutDates: Set<string>;
  dayTypeForDate: (d: string) => string | null;
  selectedDate: string | null;
  onSelectDate: (d: string) => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date().toISOString().slice(0, 10);
  const monthLabel = new Date(year, month).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="bg-white rounded-3xl border border-line shadow-card p-4">
      {/* Month header */}
      <div className="flex items-center justify-between mb-3">
        <button onClick={onPrev} className="tap no-select w-8 h-8 rounded-lg flex items-center justify-center text-ink-soft">
          ‹
        </button>
        <span className="font-display font-bold text-ink text-sm">{monthLabel}</span>
        <button onClick={onNext} className="tap no-select w-8 h-8 rounded-lg flex items-center justify-center text-ink-soft">
          ›
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <div key={i} className="text-center text-xs text-ink-muted font-semibold py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) return <div key={i} />;
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const hasWorkout = workoutDates.has(dateStr);
          const isToday = dateStr === today;
          const isSelected = dateStr === selectedDate;
          const dayType = hasWorkout ? dayTypeForDate(dateStr) : null;

          return (
            <button
              key={i}
              onClick={() => onSelectDate(dateStr)}
              className={`tap no-select relative w-full aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-medium transition-all ${
                isSelected
                  ? 'bg-brand text-white'
                  : isToday
                  ? 'bg-brand-soft text-brand-deep font-bold'
                  : 'text-ink hover:bg-surface-sunken'
              }`}
            >
              {day}
              {hasWorkout && !isSelected && (
                <div
                  className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${
                    dayType ? ACCENT_COLORS[dayType] ?? 'bg-brand' : 'bg-brand'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
