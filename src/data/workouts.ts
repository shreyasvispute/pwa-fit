// Day metadata + default PPL routine. The active routine lives in storage and
// is editable by the user; this file only seeds it.
//
// Image CDN: https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/{slug}/{0|1}.jpg
import { CATALOG_BY_ID, type CatalogExercise } from './catalog';

export type Exercise = CatalogExercise;

export type SetScheme = {
  exerciseId: string;
  sets: number;
  reps: string;
  restSec: number;
  /** Target working weight in lb. 0 / undefined means "set on first workout". */
  weight?: number;
};

export type DayId = 'push' | 'pull' | 'legs';

export type DayMeta = {
  id: DayId;
  title: string;
  subtitle: string;
  emoji: string;
  accent: 'orange' | 'blue' | 'purple';
  durationMin: string;
};

export type WorkoutDay = DayMeta & {
  exercises: SetScheme[];
};

export const DAY_META: DayMeta[] = [
  {
    id: 'push',
    title: 'Push',
    subtitle: 'Chest & Triceps',
    emoji: '💪',
    accent: 'orange',
    durationMin: '50–60'
  },
  {
    id: 'pull',
    title: 'Pull',
    subtitle: 'Biceps & Back',
    emoji: '🔥',
    accent: 'blue',
    durationMin: '55–65'
  },
  {
    id: 'legs',
    title: 'Legs',
    subtitle: 'Shoulders & Legs',
    emoji: '🦵',
    accent: 'purple',
    durationMin: '60–70'
  }
];

export const DAY_META_BY_ID: Record<DayId, DayMeta> = {
  push: DAY_META[0],
  pull: DAY_META[1],
  legs: DAY_META[2]
};

export type Routine = Record<DayId, SetScheme[]>;

export const DEFAULT_ROUTINE: Routine = {
  push: [
    { exerciseId: 'bench-press', sets: 4, reps: '6–8', restSec: 150 },
    { exerciseId: 'incline-db-press', sets: 3, reps: '8–10', restSec: 90 },
    { exerciseId: 'db-fly', sets: 3, reps: '10–12', restSec: 60 },
    { exerciseId: 'cable-crossover', sets: 3, reps: '12–15', restSec: 60 },
    { exerciseId: 'tricep-dip', sets: 3, reps: '8–10', restSec: 90 },
    { exerciseId: 'rope-pushdown', sets: 3, reps: '12–15', restSec: 60 },
    { exerciseId: 'skull-crusher', sets: 3, reps: '10–12', restSec: 60 }
  ],
  pull: [
    { exerciseId: 'bb-row', sets: 4, reps: '6–8', restSec: 150 },
    { exerciseId: 'lat-pulldown', sets: 3, reps: '8–10', restSec: 90 },
    { exerciseId: 'db-row', sets: 3, reps: '8–10/side', restSec: 60 },
    { exerciseId: 'face-pull', sets: 3, reps: '12–15', restSec: 60 },
    { exerciseId: 'bb-curl', sets: 3, reps: '8–10', restSec: 90 },
    { exerciseId: 'incline-curl', sets: 3, reps: '8–10', restSec: 60 },
    { exerciseId: 'hammer-curl', sets: 3, reps: '10–12', restSec: 60 }
  ],
  legs: [
    { exerciseId: 'ohp', sets: 4, reps: '6–8', restSec: 150 },
    { exerciseId: 'lateral-raise', sets: 3, reps: '12–15', restSec: 60 },
    { exerciseId: 'rear-delt-fly', sets: 3, reps: '12–15', restSec: 60 },
    { exerciseId: 'back-squat', sets: 4, reps: '6–8', restSec: 180 },
    { exerciseId: 'rdl', sets: 3, reps: '8–10', restSec: 90 },
    { exerciseId: 'goblet-squat', sets: 3, reps: '10–12', restSec: 60 },
    { exerciseId: 'bulgarian-split', sets: 3, reps: '8–10/leg', restSec: 90 },
    { exerciseId: 'nordic-curl', sets: 3, reps: '6–8', restSec: 90 }
  ]
};

/** Look up an exercise by id from the catalog. Returns undefined if missing. */
export function getExercise(id: string): Exercise | undefined {
  return CATALOG_BY_ID[id];
}

export function buildWorkoutDays(routine: Routine): WorkoutDay[] {
  return DAY_META.map((m) => ({ ...m, exercises: routine[m.id] }));
}

export function getExerciseImage(slug: string, index = 0): string {
  return `https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/${slug}/${index}.jpg`;
}
