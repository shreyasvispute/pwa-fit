// Curated exercise catalog grouped by muscle group.
// All slugs match folder names in https://github.com/yuhonas/free-exercise-db
// Image at: https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/{slug}/{0|1}.jpg

export type CatalogExercise = {
  id: string; // stable id used in storage / routines
  name: string;
  imageSlug: string;
  primary: string;
  cue: string;
};

export type MuscleGroup = {
  id: string;
  label: string;
  emoji: string;
  exercises: CatalogExercise[];
};

export const CATALOG: MuscleGroup[] = [
  {
    id: 'chest',
    label: 'Chest',
    emoji: '🫁',
    exercises: [
      { id: 'bench-press', name: 'Barbell Bench Press', imageSlug: 'Barbell_Bench_Press_-_Medium_Grip', primary: 'Chest', cue: 'Brace, retract scapula, lower bar to lower chest under control.' },
      { id: 'incline-bb-press', name: 'Incline Barbell Press', imageSlug: 'Barbell_Incline_Bench_Press_-_Medium-Grip', primary: 'Upper Chest', cue: 'Bench at 30°. Drive bar over upper chest.' },
      { id: 'decline-bb-press', name: 'Decline Barbell Press', imageSlug: 'Decline_Barbell_Bench_Press', primary: 'Lower Chest', cue: 'Lower bar to lower pec line, squeeze at top.' },
      { id: 'incline-db-press', name: 'Incline Dumbbell Press', imageSlug: 'Incline_Dumbbell_Press', primary: 'Upper Chest', cue: 'Bench at 30°. Press up and slightly in.' },
      { id: 'flat-db-press', name: 'Flat Dumbbell Press', imageSlug: 'Dumbbell_Bench_Press', primary: 'Chest', cue: 'Lower until you feel a stretch, drive up.' },
      { id: 'db-fly', name: 'Dumbbell Flyes', imageSlug: 'Dumbbell_Flyes', primary: 'Chest', cue: 'Soft elbow bend. Hug a tree on the way up.' },
      { id: 'incline-db-fly', name: 'Incline Dumbbell Flyes', imageSlug: 'Incline_Dumbbell_Flyes', primary: 'Upper Chest', cue: 'Stretch wide, bring together over upper chest.' },
      { id: 'cable-crossover', name: 'Cable Crossovers', imageSlug: 'Cable_Crossover', primary: 'Lower Chest', cue: 'Slight forward lean. Meet hands in front of hips.' },
      { id: 'low-cable-cross', name: 'Low Cable Crossover', imageSlug: 'Low_Cable_Crossover', primary: 'Upper Chest', cue: 'Pull up and across, squeeze at top.' },
      { id: 'pec-deck', name: 'Pec Deck', imageSlug: 'Butterfly', primary: 'Chest', cue: 'Sit tall. Squeeze pads together, slow on the way back.' },
      { id: 'push-up', name: 'Push-Ups', imageSlug: 'Pushups', primary: 'Chest', cue: 'Tight core. Lower to a fist off the floor.' },
      { id: 'tricep-dip', name: 'Chest Dips', imageSlug: 'Dips_-_Chest_Version', primary: 'Lower Chest', cue: 'Lean forward. Lower to 90°, drive up.' }
    ]
  },
  {
    id: 'back',
    label: 'Back',
    emoji: '🪢',
    exercises: [
      { id: 'deadlift', name: 'Conventional Deadlift', imageSlug: 'Barbell_Deadlift', primary: 'Back / Posterior', cue: 'Bar over midfoot. Brace hard. Push the floor away.' },
      { id: 'bb-row', name: 'Barbell Bent-Over Row', imageSlug: 'Bent_Over_Barbell_Row', primary: 'Back', cue: 'Hinge to ~45°. Pull bar to lower ribs.' },
      { id: 'pendlay-row', name: 'Pendlay Row', imageSlug: 'Pendlay_Row', primary: 'Back', cue: 'Reset every rep. Explosive pull to ribs.' },
      { id: 'lat-pulldown', name: 'Lat Pulldown', imageSlug: 'Wide-Grip_Lat_Pulldown', primary: 'Lats', cue: 'Chest up. Pull bar to upper chest.' },
      { id: 'pull-up', name: 'Pull-Ups', imageSlug: 'Pullups', primary: 'Back', cue: 'Dead hang to chin over bar. Control the descent.' },
      { id: 'chin-up', name: 'Chin-Ups', imageSlug: 'Chin-Up', primary: 'Lats / Biceps', cue: 'Underhand grip. Squeeze at the top.' },
      { id: 'db-row', name: 'One-Arm Dumbbell Row', imageSlug: 'One-Arm_Dumbbell_Row', primary: 'Back', cue: 'Flat back. Pull dumbbell to hip.' },
      { id: 'tbar-row', name: 'T-Bar Row', imageSlug: 'T-Bar_Row_with_Handle', primary: 'Mid Back', cue: 'Chest tall. Drive elbows back.' },
      { id: 'seated-cable-row', name: 'Seated Cable Row', imageSlug: 'Seated_Cable_Rows', primary: 'Mid Back', cue: 'Tall posture. Pull to belly button.' },
      { id: 'face-pull', name: 'Face Pulls', imageSlug: 'Face_Pull', primary: 'Rear Delts / Traps', cue: 'Pull rope to forehead. Externally rotate.' },
      { id: 'shrug', name: 'Barbell Shrugs', imageSlug: 'Barbell_Shrug', primary: 'Traps', cue: 'Straight up, pause at the top.' },
      { id: 'good-morning', name: 'Good Mornings', imageSlug: 'Good_Morning', primary: 'Lower Back / Hams', cue: 'Soft knees. Hinge at hips, flat back.' },
      { id: 'hyperext', name: 'Hyperextensions', imageSlug: 'Hyperextensions', primary: 'Lower Back', cue: 'Hinge at hips. Squeeze glutes at top.' }
    ]
  },
  {
    id: 'shoulders',
    label: 'Shoulders',
    emoji: '🪨',
    exercises: [
      { id: 'ohp', name: 'Standing Overhead Press', imageSlug: 'Standing_Military_Press', primary: 'Shoulders', cue: 'Brace core, glutes tight. Press through, finish overhead.' },
      { id: 'seated-db-press', name: 'Seated Dumbbell Press', imageSlug: 'Seated_Dumbbell_Press', primary: 'Shoulders', cue: 'Press up, slight arc. Don\'t flare elbows.' },
      { id: 'arnold-press', name: 'Arnold Press', imageSlug: 'Arnold_Dumbbell_Press', primary: 'Shoulders', cue: 'Rotate from palms-in to palms-out as you press.' },
      { id: 'push-press', name: 'Push Press', imageSlug: 'Push_Press', primary: 'Shoulders', cue: 'Quick dip + drive. Lock out overhead.' },
      { id: 'lateral-raise', name: 'Lateral Raises', imageSlug: 'Side_Lateral_Raise', primary: 'Side Delts', cue: 'Lead with elbows. Pause briefly at shoulder height.' },
      { id: 'cable-lateral', name: 'Cable Lateral Raise', imageSlug: 'Cable_Seated_Lateral_Raise', primary: 'Side Delts', cue: 'Slow eccentric. Constant tension.' },
      { id: 'front-raise', name: 'Front Plate Raise', imageSlug: 'Front_Plate_Raise', primary: 'Front Delts', cue: 'No swing. Raise to eye level.' },
      { id: 'rear-delt-fly', name: 'Reverse Pec Deck', imageSlug: 'Reverse_Machine_Flyes', primary: 'Rear Delts', cue: 'Drive through pinky. Squeeze rear delts.' },
      { id: 'bent-over-rear-fly', name: 'Bent-Over Rear Delt Fly', imageSlug: 'Bent_Over_Dumbbell_Rear_Delt_Raise_With_Head_On_Bench', primary: 'Rear Delts', cue: 'Soft knees, flat back. Wide arc.' },
      { id: 'upright-row', name: 'Upright Row', imageSlug: 'Upright_Cable_Row', primary: 'Side Delts / Traps', cue: 'Lead with elbows. Don\'t pull above collarbone.' }
    ]
  },
  {
    id: 'biceps',
    label: 'Biceps',
    emoji: '💪',
    exercises: [
      { id: 'bb-curl', name: 'Barbell Curl', imageSlug: 'Barbell_Curl', primary: 'Biceps', cue: 'Pin elbows. No body english.' },
      { id: 'ez-curl', name: 'EZ-Bar Curl', imageSlug: 'EZ-Bar_Curl', primary: 'Biceps', cue: 'Easier on the wrists. Slow descent.' },
      { id: 'db-curl', name: 'Dumbbell Curl', imageSlug: 'Dumbbell_Bicep_Curl', primary: 'Biceps', cue: 'Supinate as you curl. Squeeze at top.' },
      { id: 'incline-curl', name: 'Incline Dumbbell Curl', imageSlug: 'Incline_Dumbbell_Curl', primary: 'Biceps', cue: 'Bench at 60°. Full stretch at bottom.' },
      { id: 'hammer-curl', name: 'Hammer Curl', imageSlug: 'Hammer_Curls', primary: 'Biceps / Brachialis', cue: 'Neutral grip. Slow on the way down.' },
      { id: 'preacher-curl', name: 'Preacher Curl', imageSlug: 'Preacher_Curl', primary: 'Biceps', cue: 'Don\'t fully lock out. Constant tension.' },
      { id: 'concentration', name: 'Concentration Curl', imageSlug: 'Concentration_Curls', primary: 'Biceps', cue: 'Elbow against thigh. Pure isolation.' },
      { id: 'cable-curl', name: 'Cable Curl', imageSlug: 'Cable_Curl', primary: 'Biceps', cue: 'Constant tension throughout the full range.' },
      { id: 'spider-curl', name: 'Spider Curl', imageSlug: 'Spider_Curl', primary: 'Biceps', cue: 'Chest on incline. Strict, no momentum.' }
    ]
  },
  {
    id: 'triceps',
    label: 'Triceps',
    emoji: '🦾',
    exercises: [
      { id: 'close-grip-bench', name: 'Close-Grip Bench Press', imageSlug: 'Close-Grip_Barbell_Bench_Press', primary: 'Triceps', cue: 'Shoulder-width grip. Elbows tucked.' },
      { id: 'tricep-dip-bench', name: 'Bench Dips', imageSlug: 'Bench_Dips', primary: 'Triceps', cue: 'Stay vertical. Elbows back, not flared.' },
      { id: 'tricep-dip', name: 'Tricep Dips', imageSlug: 'Dips_-_Triceps_Version', primary: 'Triceps', cue: 'Stay vertical. Elbows back, not flared.' },
      { id: 'rope-pushdown', name: 'Rope Pushdown', imageSlug: 'Triceps_Pushdown', primary: 'Triceps', cue: 'Pin elbows to ribs. Spread the rope at the bottom.' },
      { id: 'cable-pushdown', name: 'Cable Pushdown', imageSlug: 'Triceps_Pushdown_-_V-Bar_Attachment', primary: 'Triceps', cue: 'Lock elbows in. Lock out at the bottom.' },
      { id: 'skull-crusher', name: 'Skull Crushers', imageSlug: 'EZ-Bar_Skullcrusher', primary: 'Triceps', cue: 'Elbows fixed. Lower bar past the crown of head.' },
      { id: 'overhead-tri', name: 'Overhead Tricep Extension', imageSlug: 'Standing_Dumbbell_Triceps_Extension', primary: 'Triceps', cue: 'Elbows by ears. Stretch the long head.' },
      { id: 'tri-kickback', name: 'Tricep Kickback', imageSlug: 'Tricep_Dumbbell_Kickback', primary: 'Triceps', cue: 'Upper arm parallel. Extend fully.' },
      { id: 'diamond-pushup', name: 'Diamond Push-Ups', imageSlug: 'Pushups_-_Close_Triceps_Position', primary: 'Triceps', cue: 'Hands form diamond. Elbows tracking back.' }
    ]
  },
  {
    id: 'quads',
    label: 'Quads',
    emoji: '🦵',
    exercises: [
      { id: 'back-squat', name: 'Barbell Back Squat', imageSlug: 'Barbell_Squat', primary: 'Quads', cue: 'Brace, knees track toes. Below parallel.' },
      { id: 'front-squat', name: 'Front Squat', imageSlug: 'Front_Barbell_Squat', primary: 'Quads', cue: 'Elbows high. Vertical torso through the lift.' },
      { id: 'goblet-squat', name: 'Goblet Squat', imageSlug: 'Goblet_Squat', primary: 'Quads', cue: 'Vertical torso. Elbows inside knees at the bottom.' },
      { id: 'leg-press', name: 'Leg Press', imageSlug: 'Leg_Press', primary: 'Quads', cue: 'Feet shoulder-width. Don\'t lock out hard.' },
      { id: 'leg-ext', name: 'Leg Extensions', imageSlug: 'Leg_Extensions', primary: 'Quads', cue: 'Squeeze at top. Slow the negative.' },
      { id: 'hack-squat', name: 'Hack Squat', imageSlug: 'Hack_Squat', primary: 'Quads', cue: 'Sit back into the pad. Drive through heels.' },
      { id: 'walking-lunge', name: 'Walking Lunges', imageSlug: 'Bodyweight_Walking_Lunge', primary: 'Quads / Glutes', cue: 'Step long. Front shin vertical.' },
      { id: 'bulgarian-split', name: 'Bulgarian Split Squat', imageSlug: 'Dumbbell_Lunges', primary: 'Quads / Glutes', cue: 'Front shin vertical. Drive through front heel.' },
      { id: 'step-up', name: 'Dumbbell Step-Up', imageSlug: 'Dumbbell_Step_Ups', primary: 'Quads / Glutes', cue: 'Drive through the heel of the top foot.' }
    ]
  },
  {
    id: 'hamstrings',
    label: 'Hamstrings',
    emoji: '🐎',
    exercises: [
      { id: 'rdl', name: 'Romanian Deadlift', imageSlug: 'Romanian_Deadlift', primary: 'Hamstrings', cue: 'Soft knees. Push hips back. Feel the stretch.' },
      { id: 'sldl', name: 'Stiff-Leg Deadlift', imageSlug: 'Stiff-Legged_Barbell_Deadlift', primary: 'Hamstrings', cue: 'Bar close to legs. Hinge, don\'t squat.' },
      { id: 'lying-leg-curl', name: 'Lying Leg Curl', imageSlug: 'Lying_Leg_Curls', primary: 'Hamstrings', cue: 'Squeeze at top. Slow eccentric.' },
      { id: 'seated-leg-curl', name: 'Seated Leg Curl', imageSlug: 'Seated_Leg_Curl', primary: 'Hamstrings', cue: 'Drive heels down and back.' },
      { id: 'nordic-curl', name: 'Nordic Hamstring Curl', imageSlug: 'Lying_Leg_Curls', primary: 'Hamstrings', cue: 'Anchor feet. Lower slowly.' },
      { id: 'glute-ham', name: 'Glute Ham Raise', imageSlug: 'Glute_Ham_Raise', primary: 'Hamstrings / Glutes', cue: 'Hinge slowly. Squeeze hams to come up.' }
    ]
  },
  {
    id: 'glutes',
    label: 'Glutes',
    emoji: '🍑',
    exercises: [
      { id: 'hip-thrust', name: 'Barbell Hip Thrust', imageSlug: 'Barbell_Hip_Thrust', primary: 'Glutes', cue: 'Drive through heels. Squeeze at lockout.' },
      { id: 'glute-bridge', name: 'Glute Bridge', imageSlug: 'Butt_Lift_Bridge', primary: 'Glutes', cue: 'Posterior tilt. Squeeze hard at top.' },
      { id: 'cable-kickback', name: 'Cable Glute Kickback', imageSlug: 'Cable_Hip_Adduction', primary: 'Glutes', cue: 'Slow and controlled. Squeeze at end range.' },
      { id: 'sumo-dl', name: 'Sumo Deadlift', imageSlug: 'Sumo_Deadlift', primary: 'Glutes / Hams', cue: 'Wide stance, toes out. Drive knees out.' }
    ]
  },
  {
    id: 'calves',
    label: 'Calves',
    emoji: '🦶',
    exercises: [
      { id: 'standing-calf', name: 'Standing Calf Raise', imageSlug: 'Standing_Calf_Raises', primary: 'Calves', cue: 'Full stretch at bottom, full contraction at top.' },
      { id: 'seated-calf', name: 'Seated Calf Raise', imageSlug: 'Seated_Calf_Raise', primary: 'Soleus', cue: 'Slow and deep. Pause at the top.' },
      { id: 'leg-press-calf', name: 'Leg Press Calf Raise', imageSlug: 'Calf_Press_On_The_Leg_Press_Machine', primary: 'Calves', cue: 'Drive through balls of feet.' }
    ]
  },
  {
    id: 'core',
    label: 'Core',
    emoji: '🎯',
    exercises: [
      { id: 'plank', name: 'Plank', imageSlug: 'Plank', primary: 'Core', cue: 'Squeeze everything. No sag, no pike.' },
      { id: 'hanging-leg-raise', name: 'Hanging Leg Raise', imageSlug: 'Hanging_Leg_Raise', primary: 'Lower Abs', cue: 'No swing. Curl pelvis up.' },
      { id: 'cable-crunch', name: 'Cable Crunch', imageSlug: 'Cable_Crunch', primary: 'Abs', cue: 'Crunch from ribs to hips. Don\'t pull with arms.' },
      { id: 'crunch', name: 'Crunch', imageSlug: 'Crunches', primary: 'Abs', cue: 'Curl up, not sit up. Squeeze abs.' },
      { id: 'russian-twist', name: 'Russian Twist', imageSlug: 'Russian_Twist', primary: 'Obliques', cue: 'Lean back. Rotate from torso, not arms.' },
      { id: 'ab-rollout', name: 'Ab Rollout', imageSlug: 'Ab_Roller', primary: 'Core', cue: 'Roll out as far as you can stay braced.' }
    ]
  }
];

// Build a flat lookup for fast access
export const CATALOG_BY_ID: Record<string, CatalogExercise> = (() => {
  const out: Record<string, CatalogExercise> = {};
  for (const group of CATALOG) {
    for (const ex of group.exercises) {
      out[ex.id] = ex;
    }
  }
  return out;
})();

export function getCatalogExercise(id: string): CatalogExercise | undefined {
  return CATALOG_BY_ID[id];
}
