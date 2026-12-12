// Lightweight localStorage JSON store for workout logs and the user's routine.
import {
  DEFAULT_ROUTINE,
  type DayId,
  type Routine,
  type SetScheme,
  type WorkoutDay
} from '../data/workouts';

export type LoggedSet = {
  weight: number;
  reps: number;
  done: boolean;
};

export type WorkoutSession = {
  id: string; // ISO timestamp
  dayId: DayId;
  startedAt: string;
  completedAt?: string;
  // exerciseId -> sets[]
  sets: Record<string, LoggedSet[]>;
};

const KEY_V1 = 'ppl-fit:v1';
const KEY = 'ppl-fit:v2';

type StoreV1 = {
  sessions: WorkoutSession[];
  lastWeight: Record<string, number>;
};

type Store = {
  sessions: WorkoutSession[];
  // Last-used weight per exerciseId for prefill
  lastWeight: Record<string, number>;
  // The user's editable routine
  routine: Routine;
};

function migrate(): Store {
  // First: try v2
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Store>;
      return {
        sessions: parsed.sessions ?? [],
        lastWeight: parsed.lastWeight ?? {},
        routine: normalizeRoutine(parsed.routine)
      };
    }
  } catch {
    // fall through
  }

  // Fall back to v1 → migrate to v2
  try {
    const rawV1 = localStorage.getItem(KEY_V1);
    if (rawV1) {
      const v1 = JSON.parse(rawV1) as StoreV1;
      const migrated: Store = {
        sessions: v1.sessions ?? [],
        lastWeight: v1.lastWeight ?? {},
        routine: cloneRoutine(DEFAULT_ROUTINE)
      };
      localStorage.setItem(KEY, JSON.stringify(migrated));
      // keep v1 around — harmless and lets us roll back
      return migrated;
    }
  } catch {
    // fall through
  }

  return {
    sessions: [],
    lastWeight: {},
    routine: cloneRoutine(DEFAULT_ROUTINE)
  };
}

function normalizeRoutine(r: Routine | undefined): Routine {
  if (!r) return cloneRoutine(DEFAULT_ROUTINE);
  return {
    push: Array.isArray(r.push) ? r.push : DEFAULT_ROUTINE.push.slice(),
    pull: Array.isArray(r.pull) ? r.pull : DEFAULT_ROUTINE.pull.slice(),
    legs: Array.isArray(r.legs) ? r.legs : DEFAULT_ROUTINE.legs.slice()
  };
}

function cloneRoutine(r: Routine): Routine {
  return {
    push: r.push.map((s) => ({ ...s })),
    pull: r.pull.map((s) => ({ ...s })),
    legs: r.legs.map((s) => ({ ...s }))
  };
}

function read(): Store {
  return migrate();
}

function write(s: Store): void {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function getAllSessions(): WorkoutSession[] {
  return read().sessions.slice().sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export function getActiveSession(dayId: DayId): WorkoutSession | undefined {
  const today = new Date().toISOString().slice(0, 10);
  return read().sessions.find(
    (s) => s.dayId === dayId && !s.completedAt && s.startedAt.slice(0, 10) === today
  );
}

export function startSession(day: WorkoutDay): WorkoutSession {
  const store = read();
  const sets: Record<string, LoggedSet[]> = {};
  for (const ex of day.exercises) {
    // Prefer the routine-prescribed weight; fall back to last logged weight.
    const target = ex.weight ?? store.lastWeight[ex.exerciseId] ?? 0;
    const targetReps = parseRepsTarget(ex.reps);
    sets[ex.exerciseId] = Array.from({ length: ex.sets }, () => ({
      weight: target,
      reps: targetReps,
      done: false
    }));
  }
  const session: WorkoutSession = {
    id: new Date().toISOString(),
    dayId: day.id,
    startedAt: new Date().toISOString(),
    sets
  };
  store.sessions.push(session);
  write(store);
  return session;
}

/** Parse the lower bound of a reps range like "8–10" or "8-10/leg" → 8. */
function parseRepsTarget(reps: string): number {
  const m = reps.match(/\d+/);
  return m ? Number(m[0]) : 0;
}

export function updateSession(updated: WorkoutSession): void {
  const store = read();
  const idx = store.sessions.findIndex((s) => s.id === updated.id);
  if (idx >= 0) store.sessions[idx] = updated;
  else store.sessions.push(updated);

  // Track last weight per exercise for prefill
  for (const [exId, sets] of Object.entries(updated.sets)) {
    const last = sets.filter((s) => s.done && s.weight > 0).at(-1);
    if (last) store.lastWeight[exId] = last.weight;
  }
  write(store);
}

export function completeSession(id: string): void {
  const store = read();
  const s = store.sessions.find((x) => x.id === id);
  if (s) {
    s.completedAt = new Date().toISOString();
    write(store);
  }
}

export function deleteSession(id: string): void {
  const store = read();
  store.sessions = store.sessions.filter((s) => s.id !== id);
  write(store);
}

export function getLastWeight(exerciseId: string): number {
  return read().lastWeight[exerciseId] ?? 0;
}

// ─────────────────────────── Routine API ───────────────────────────

export function getRoutine(): Routine {
  return read().routine;
}

export function saveRoutineDay(id: DayId, exercises: SetScheme[]): void {
  const store = read();
  store.routine[id] = exercises;
  write(store);
}

export function resetRoutineDay(id: DayId): void {
  const store = read();
  store.routine[id] = DEFAULT_ROUTINE[id].map((s) => ({ ...s }));
  write(store);
}
