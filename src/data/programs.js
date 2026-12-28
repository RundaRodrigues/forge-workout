const ppl = {
  id: 'gym-ppl',
  name: 'PPL Low Volume',
  description: 'Push, Pull e Pernas em três sessões de força. O quarto dia é para core e condicionamento.',
  workoutDays: [1, 3, 5, 6],
  days: [
    {
      id: 'push',
      name: 'Push',
      subtitle: 'Peito · Ombros · Tríceps',
      category: 'push',
      exercises: [
        { exerciseId: 'bench-press', sets: 3, repRange: [5, 8] },
        { exerciseId: 'overhead-press', sets: 2, repRange: [6, 8] },
        { exerciseId: 'incline-press', sets: 2, repRange: [6, 10] },
        { exerciseId: 'lateral-raise', sets: 2, repRange: [8, 12] },
        { exerciseId: 'triceps-pushdown', sets: 2, repRange: [8, 12] },
      ],
    },
    {
      id: 'pull',
      name: 'Pull',
      subtitle: 'Costas · Ombro posterior · Bíceps',
      category: 'pull',
      exercises: [
        { exerciseId: 'barbell-row', sets: 3, repRange: [5, 8] },
        { exerciseId: 'lat-pulldown', sets: 3, repRange: [6, 10] },
        { exerciseId: 'rear-delt-fly', sets: 2, repRange: [8, 12] },
        { exerciseId: 'bicep-curl', sets: 2, repRange: [8, 12] },
      ],
    },
    {
      id: 'legs',
      name: 'Pernas',
      subtitle: 'Quadríceps · Posterior · Glúteos · Panturrilhas',
      category: 'legs',
      exercises: [
        { exerciseId: 'squat', sets: 3, repRange: [5, 8] },
        { exerciseId: 'romanian-deadlift', sets: 2, repRange: [6, 8] },
        { exerciseId: 'leg-press', sets: 2, repRange: [6, 10] },
        { exerciseId: 'leg-curl', sets: 2, repRange: [8, 12] },
        { exerciseId: 'calf-raise', sets: 2, repRange: [8, 12] },
      ],
    },
    {
      id: 'conditioning',
      name: 'Condicionamento',
      subtitle: 'Core · Condicionamento',
      category: 'legs',
      exercises: [
        { exerciseId: 'dead-bug', sets: 2, repRange: [8, 12] },
        { exerciseId: 'mountain-climber', sets: 3, repRange: [20, 30] },
        { exerciseId: 'hanging-knee-raise', sets: 2, repRange: [8, 12] },
      ],
    },
  ],
}

export const PROGRAMS = {
  'gym-ppl': ppl,
  'gym-ppl-female': {
    ...ppl,
    id: 'gym-ppl-female',
    name: 'PPL Low Volume — Glúteos',
    days: ppl.days.map(day => day.id === 'legs' ? {
      ...day,
      name: 'Pernas e glúteos',
      subtitle: 'Glúteos · Quadríceps · Posterior',
      exercises: [
        { exerciseId: 'hip-thrust', sets: 3, repRange: [5, 8] },
        { exerciseId: 'squat', sets: 3, repRange: [5, 8] },
        { exerciseId: 'romanian-deadlift', sets: 2, repRange: [6, 10] },
        { exerciseId: 'leg-curl', sets: 2, repRange: [8, 12] },
      ],
    } : day),
  },
  // Os IDs antigos continuam vinculando sessões Upper/Lower já registradas.
  'lv-ppl': {
    id: 'lv-ppl',
    name: 'Hipertrofia — Upper / Lower',
    description: 'Quatro sessões de força em baixo volume, com variações A/B, cargas desafiadoras e um dia separado para condicionamento.',
    workoutDays: [1, 2, 3, 4, 5],
    days: [
      {
        id: 'upper-a',
        name: 'Upper A',
        subtitle: 'Peito · Costas · Ombros · Braços',
        category: 'push',
        exercises: [
          { exerciseId: 'bench-press', sets: 3, repRange: [5, 8] },
          { exerciseId: 'barbell-row', sets: 3, repRange: [6, 8] },
          { exerciseId: 'incline-press', sets: 2, repRange: [6, 10] },
          { exerciseId: 'lat-pulldown', sets: 2, repRange: [6, 10] },
          { exerciseId: 'lateral-raise', sets: 2, repRange: [8, 12] },
          { exerciseId: 'triceps-pushdown', sets: 2, repRange: [8, 12] },
        ],
      },
      {
        id: 'lower-a',
        name: 'Lower A',
        subtitle: 'Quadríceps · Glúteos · Panturrilhas',
        category: 'legs',
        exercises: [
          { exerciseId: 'squat', sets: 3, repRange: [5, 8] },
          { exerciseId: 'leg-press', sets: 2, repRange: [6, 10] },
          { exerciseId: 'romanian-deadlift', sets: 2, repRange: [6, 10] },
          { exerciseId: 'leg-extension', sets: 2, repRange: [8, 12] },
          { exerciseId: 'calf-raise', sets: 2, repRange: [8, 12] },
        ],
      },
      {
        id: 'upper-b',
        name: 'Upper B',
        subtitle: 'Costas · Peito · Ombro Posterior · Braços',
        category: 'pull',
        exercises: [
          { exerciseId: 'pullup', sets: 3, repRange: [5, 8] },
          { exerciseId: 'dumbbell-press', sets: 3, repRange: [6, 10] },
          { exerciseId: 'seated-cable-row', sets: 2, repRange: [6, 10] },
          { exerciseId: 'face-pull', sets: 2, repRange: [8, 12] },
          { exerciseId: 'bicep-curl', sets: 2, repRange: [8, 12] },
        ],
      },
      {
        id: 'lower-b',
        name: 'Lower B',
        subtitle: 'Posterior · Glúteos · Unilateral',
        category: 'legs',
        exercises: [
          { exerciseId: 'romanian-deadlift', sets: 3, repRange: [5, 8] },
          { exerciseId: 'hip-thrust', sets: 3, repRange: [6, 10] },
          { exerciseId: 'leg-curl', sets: 2, repRange: [8, 12] },
          { exerciseId: 'bulgarian-split-squat', sets: 2, repRange: [6, 10] },
          { exerciseId: 'calf-raise', sets: 2, repRange: [8, 12] },
        ],
      },
      {
        id: 'conditioning',
        name: 'Condicionamento',
        subtitle: 'Cardio · Core · Mobilidade',
        category: 'legs',
        exercises: [
          { exerciseId: 'plank', sets: 3, repRange: [30, 60] },
          { exerciseId: 'mountain-climber', sets: 3, repRange: [20, 40] },
          { exerciseId: 'hanging-knee-raise', sets: 3, repRange: [8, 15] },
        ],
      },
    ],
  },

  'lv-ppl-female': {
    id: 'lv-ppl-female',
    name: 'Hipertrofia — Glúteos & Upper/Lower',
    description: 'Quatro sessões de força em baixo volume, com dois estímulos de inferiores e um dia separado para condicionamento.',
    workoutDays: [1, 2, 3, 4, 5],
    days: [
      {
        id: 'upper-a',
        name: 'Upper A',
        subtitle: 'Peito · Costas · Ombros · Braços',
        category: 'push',
        exercises: [
          { exerciseId: 'incline-press',  sets: 3, repRange: [5, 8] },
          { exerciseId: 'lat-pulldown', sets: 2, repRange: [6, 10] },
          { exerciseId: 'overhead-press', sets: 2, repRange: [5, 8] },
          { exerciseId: 'lateral-raise',  sets: 2, repRange: [8, 12] },
          { exerciseId: 'triceps-pushdown', sets: 2, repRange: [8, 12] },
        ],
      },
      {
        id: 'lower-a',
        name: 'Glúteos A',
        subtitle: 'Glúteos · Posterior · Quadríceps',
        category: 'legs',
        exercises: [
          { exerciseId: 'hip-thrust', sets: 3, repRange: [6, 10] },
          { exerciseId: 'squat', sets: 3, repRange: [5, 8] },
          { exerciseId: 'romanian-deadlift', sets: 2, repRange: [6, 10] },
          { exerciseId: 'leg-curl', sets: 2, repRange: [8, 12] },
        ],
      },
      {
        id: 'upper-b',
        name: 'Upper B',
        subtitle: 'Costas · Peito · Ombros · Braços',
        category: 'pull',
        exercises: [
          { exerciseId: 'pullup', sets: 3, repRange: [5, 8] },
          { exerciseId: 'dumbbell-press', sets: 3, repRange: [6, 10] },
          { exerciseId: 'seated-cable-row', sets: 2, repRange: [6, 10] },
          { exerciseId: 'face-pull', sets: 2, repRange: [8, 12] },
          { exerciseId: 'bicep-curl', sets: 2, repRange: [8, 12] },
          { exerciseId: 'triceps-pushdown', sets: 2, repRange: [8, 12] },
        ],
      },
      {
        id: 'lower-b',
        name: 'Glúteos B',
        subtitle: 'Quadríceps · Glúteos · Panturrilhas',
        category: 'legs',
        exercises: [
          { exerciseId: 'leg-press', sets: 3, repRange: [6, 10] },
          { exerciseId: 'bulgarian-split-squat', sets: 2, repRange: [6, 10] },
          { exerciseId: 'leg-extension', sets: 2, repRange: [8, 12] },
          { exerciseId: 'hip-thrust', sets: 2, repRange: [6, 10] },
          { exerciseId: 'calf-raise', sets: 2, repRange: [8, 12] },
        ],
      },
      {
        id: 'conditioning',
        name: 'Condicionamento',
        subtitle: 'Core · Cardio · Recuperação ativa',
        category: 'legs',
        exercises: [
          { exerciseId: 'plank', sets: 3, repRange: [30, 60] },
          { exerciseId: 'mountain-climber', sets: 3, repRange: [20, 40] },
          { exerciseId: 'hanging-knee-raise', sets: 3, repRange: [8, 15] },
        ],
      },
    ],
  },

  'home-calisthenics': {
    id: 'home-calisthenics',
    name: 'Casa — Força & Condicionamento',
    description: 'Quatro sessões curtas de força com barra e peso corporal, mais um dia de core e condicionamento.',
    workoutDays: [1, 2, 3, 4, 5],
    days: [
      {
        id: 'home-pull',
        name: 'Barra',
        subtitle: 'Costas · Bíceps · Core',
        category: 'pull',
        exercises: [
          { exerciseId: 'pullup',             sets: 3, repRange: [5, 8] },
          { exerciseId: 'chinup',             sets: 2, repRange: [6, 10] },
          { exerciseId: 'hanging-knee-raise', sets: 2, repRange: [8, 12] },
        ],
      },
      {
        id: 'home-legs',
        name: 'Pernas',
        subtitle: 'Quadríceps · Glúteos · Core',
        category: 'legs',
        exercises: [
          { exerciseId: 'bodyweight-squat',        sets: 3, repRange: [10, 15] },
          { exerciseId: 'bulgarian-split-squat',   sets: 3, repRange: [6, 10] },
          { exerciseId: 'reverse-lunge',           sets: 2, repRange: [8, 10] },
          { exerciseId: 'single-leg-glute-bridge', sets: 2, repRange: [8, 12] },
          { exerciseId: 'calf-raise',              sets: 2, repRange: [10, 15] },
        ],
      },
      {
        id: 'home-push',
        name: 'Push',
        subtitle: 'Peito · Ombro · Tríceps',
        category: 'push',
        exercises: [
          { exerciseId: 'push-up',          sets: 3, repRange: [6, 12] },
          { exerciseId: 'pike-push-up',     sets: 2, repRange: [6, 10] },
          { exerciseId: 'chair-dip',        sets: 2, repRange: [8, 12] },
          { exerciseId: 'decline-push-up',  sets: 2, repRange: [6, 10] },
        ],
      },
      {
        id: 'home-core',
        name: 'Core',
        subtitle: 'Abdômen · Condicionamento',
        category: 'legs',
        exercises: [
          { exerciseId: 'plank',              sets: 2, repRange: [30, 45] },
          { exerciseId: 'dead-bug',           sets: 2, repRange: [8, 10] },
          { exerciseId: 'mountain-climber',   sets: 3, repRange: [20, 30] },
          { exerciseId: 'hanging-knee-raise', sets: 2, repRange: [8, 12] },
        ],
      },
      {
        id: 'home-full',
        name: 'Full',
        subtitle: 'Corpo todo · Queima',
        category: 'push',
        exercises: [
          { exerciseId: 'pullup',                  sets: 2, repRange: [5, 8] },
          { exerciseId: 'decline-push-up',         sets: 2, repRange: [6, 10] },
          { exerciseId: 'bulgarian-split-squat',   sets: 2, repRange: [6, 10] },
          { exerciseId: 'glute-bridge',            sets: 2, repRange: [10, 15] },
          { exerciseId: 'mountain-climber',        sets: 3, repRange: [20, 30] },
        ],
      },
    ],
  },
}

export const DEFAULT_GYM_SPLIT = 'upper-lower'

export function getProgramId(trainingMode, gender, gymSplit) {
  if (trainingMode === 'home') return 'home-calisthenics'
  if (gymSplit === 'ppl') return gender === 'female' ? 'gym-ppl-female' : 'gym-ppl'
  return gender === 'female' ? 'lv-ppl-female' : 'lv-ppl'
}

/** Given a list of workout history entries, figure out what the next day should be */
export function getNextProgramDay(programId, history) {
  const program = PROGRAMS[programId]
  if (!program) return null

  const days = program.days
  const legacyHistory = history.every(entry => !entry.programId)
  const lastEntry = history.filter(entry =>
    (entry.programId === programId || legacyHistory) && days.some(day => day.id === entry.dayId)
  ).at(-1)
  const lastIndex = days.findIndex(day => day.id === lastEntry?.dayId)
  return days[(lastIndex + 1) % days.length]
}

/** Get today's scheduled day (or null = rest day) based on a simple schedule */
export function getTodaySchedule(programId, history) {
  const program = PROGRAMS[programId]
  if (!program) return null

  if (!program.workoutDays.includes(new Date().getDay())) return null
  return getNextProgramDay(programId, history)
}
