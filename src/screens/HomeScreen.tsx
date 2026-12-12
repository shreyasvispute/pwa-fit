import { useState } from 'react';
import { buildWorkoutDays, type DayId, type WorkoutDay } from '../data/workouts';
import { getAllSessions, getRoutine } from '../lib/storage';
import { applyTheme, getStoredTheme, nextTheme, THEMES, type ThemeId } from '../lib/theme';
import { fireComicBurst } from '../components/ComicBurst';
import { haptic } from '../lib/haptics';

type Props = {
  onPickDay: (day: WorkoutDay) => void;
  onOpenHistory: () => void;
  onOpenRoutine: (dayId?: DayId) => void;
};

const ACCENT_BG: Record<WorkoutDay['accent'], string> = {
  orange: 'from-orange-100 to-orange-50',
  blue: 'from-blue-100 to-blue-50',
  purple: 'from-purple-100 to-purple-50'
};
const ACCENT_DOT: Record<WorkoutDay['accent'], string> = {
  orange: 'bg-accent-orange',
  blue: 'bg-accent-blue',
  purple: 'bg-accent-purple'
};

function suggestNextDay(): DayId {
  const sessions = getAllSessions();
  const last = sessions.find((s) => s.completedAt);
  if (!last) return 'push';
  const order: DayId[] = ['push', 'legs', 'pull'];
  const idx = order.indexOf(last.dayId);
  return order[(idx + 1) % order.length];
}

export function HomeScreen({ onPickDay, onOpenHistory, onOpenRoutine }: Props) {
  const [theme, setTheme] = useState<ThemeId>(() => getStoredTheme());
  const themeMeta = THEMES.find((t) => t.id === theme) ?? THEMES[0];
  const cycleTheme = () => {
    const id = nextTheme(theme);
    setTheme(id);
    applyTheme(id);
    haptic.light();
    if (id === 'comic') fireComicBurst({ text: 'COMIC!', x: 75, y: 18 });
  };
  const sessions = getAllSessions();
  const completed = sessions.filter((s) => s.completedAt);
  const routine = getRoutine();
  const days = buildWorkoutDays(routine);

  const next = suggestNextDay();
  const nextDay = days.find((d) => d.id === next)!;

  // Streak: consecutive days with a completed workout
  const streak = computeStreak(completed.map((s) => s.completedAt!));

  const totalRoutineExercises =
    routine.push.length + routine.pull.length + routine.legs.length;

  return (
    <div className="min-h-full bg-surface-alt">
      <div className="safe-top px-5 pt-4 pb-6 max-w-md mx-auto">
        {/* Greeting */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-ink-muted text-sm">{niceDate()}</div>
            <h1 className="font-display font-extrabold text-3xl text-ink mt-0.5">
              {greeting()} 👋
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={cycleTheme}
              className="tap no-select h-11 px-3 rounded-2xl bg-white border border-line shadow-card flex items-center gap-1.5 text-sm font-bold text-ink"
              aria-label={`Switch theme (current: ${themeMeta.label})`}
              title={`Theme: ${themeMeta.label} — tap to switch`}
            >
              <span className="text-base">{themeMeta.emoji}</span>
              <span className="hidden xs:inline">{themeMeta.label}</span>
            </button>
            <button
              onClick={onOpenHistory}
              className="tap no-select w-11 h-11 rounded-2xl bg-white border border-line shadow-card flex items-center justify-center text-xl"
              aria-label="History"
            >
              📖
            </button>
          </div>
        </div>

        {/* Stats strip */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <StatCard label="Streak" value={`${streak}`} unit="days" emoji="🔥" />
          <StatCard label="Workouts" value={`${completed.length}`} unit="total" emoji="🏆" />
        </div>

        {/* Up next hero */}
        <div className="mt-6">
          <div className="text-xs uppercase tracking-wider text-ink-muted font-bold mb-2">
            Up next
          </div>
          <button
            onClick={() => onPickDay(nextDay)}
            className={`tap no-select speed-lines w-full text-left rounded-3xl p-5 bg-gradient-to-br ${ACCENT_BG[nextDay.accent]} border border-line shadow-card`}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-ink-soft text-sm font-semibold">
                  <span className={`w-2 h-2 rounded-full ${ACCENT_DOT[nextDay.accent]}`} />
                  Day · {nextDay.title}
                </div>
                <div className="font-display font-extrabold text-3xl text-ink mt-1">
                  {nextDay.subtitle}
                </div>
                <div className="text-ink-soft text-sm mt-1">
                  {nextDay.exercises.length} exercises · {nextDay.durationMin} min
                </div>
              </div>
              <div className="text-5xl">{nextDay.emoji}</div>
            </div>
            <div className="mt-5 inline-flex items-center gap-2 bg-brand text-white font-bold px-5 py-3 rounded-2xl shadow-edge active:translate-y-[2px] active:shadow-none">
              Start workout →
            </div>
          </button>
        </div>

        {/* My Routine card */}
        <div className="mt-6">
          <div className="text-xs uppercase tracking-wider text-ink-muted font-bold mb-2">
            My Routine
          </div>
          <button
            onClick={() => onOpenRoutine()}
            className="tap no-select w-full text-left rounded-3xl p-5 bg-white border border-line shadow-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-display font-extrabold text-xl text-ink leading-tight">
                  Customize your plan
                </div>
                <div className="text-ink-soft text-sm mt-1">
                  Push · Pull · Legs · {totalRoutineExercises} exercises
                </div>
                <div className="mt-3 flex gap-1.5">
                  {days.map((d) => (
                    <span
                      key={d.id}
                      className={`text-[11px] font-bold px-2 py-1 rounded-full ${tagClass(d.accent)}`}
                    >
                      {d.emoji} {d.exercises.length}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-3xl">⚙️</div>
            </div>
            <div className="mt-4 inline-flex items-center gap-2 bg-ink text-white font-bold px-4 py-2.5 rounded-2xl shadow-edge active:translate-y-[2px] active:shadow-none text-sm">
              Edit routine →
            </div>
          </button>
        </div>

        {/* Other days */}
        <div className="mt-8">
          <div className="text-xs uppercase tracking-wider text-ink-muted font-bold mb-2">
            All days
          </div>
          <div className="space-y-3">
            {days.map((d) => (
              <div
                key={d.id}
                className="bg-white rounded-2xl p-4 border border-line shadow-card flex items-center gap-3"
              >
                <button
                  onClick={() => onPickDay(d)}
                  className="tap no-select flex items-center gap-4 flex-1 min-w-0 text-left"
                >
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${ACCENT_BG[d.accent]} flex items-center justify-center text-2xl`}>
                    {d.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-ink">{d.title} · {d.subtitle}</div>
                    <div className="text-ink-muted text-sm">{d.exercises.length} exercises</div>
                  </div>
                </button>
                <button
                  onClick={() => onOpenRoutine(d.id)}
                  className="tap no-select w-9 h-9 rounded-xl bg-surface-sunken border border-line text-ink flex items-center justify-center text-sm"
                  aria-label={`Edit ${d.title}`}
                >
                  ✏️
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function tagClass(accent: WorkoutDay['accent']): string {
  switch (accent) {
    case 'orange':
      return 'bg-orange-100 text-orange-700';
    case 'blue':
      return 'bg-blue-100 text-blue-700';
    case 'purple':
      return 'bg-purple-100 text-purple-700';
  }
}

function StatCard({ label, value, unit, emoji }: { label: string; value: string; unit: string; emoji: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-line shadow-card">
      <div className="flex items-center gap-2 text-ink-muted text-xs font-semibold uppercase tracking-wide">
        <span>{emoji}</span>
        {label}
      </div>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="font-display font-extrabold text-2xl text-ink">{value}</span>
        <span className="text-ink-muted text-xs">{unit}</span>
      </div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function niceDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });
}

function computeStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const days = new Set(dates.map((d) => d.slice(0, 10)));
  let streak = 0;
  const cursor = new Date();
  // Allow today OR yesterday as the start
  if (!days.has(cursor.toISOString().slice(0, 10))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(cursor.toISOString().slice(0, 10))) return 0;
  }
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
