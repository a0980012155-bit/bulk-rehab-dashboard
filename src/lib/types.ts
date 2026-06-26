export type DailyLog = {
  id?: number;
  date: Date;
  morningWeightKg?: number | null;
  waistCm?: number | null;
  calories?: number | null;
  proteinG?: number | null;
  carbsG?: number | null;
  fatG?: number | null;
  sleepHours?: number | null;
  stressLevel?: number | null;
  sorenessLevel?: number | null;
  hungerLevel?: number | null;
  steps?: number | null;
  trainedToday: boolean;
  notes?: string | null;
};

export type TrainingLog = {
  id?: number;
  date: Date;
  exercise: string;
  muscleGroup: string;
  sets: number;
  reps: number;
  weightKg: number;
  rir?: number | null;
  rpe?: number | null;
  painLevel?: number | null;
  notes?: string | null;
};

export type Setting = {
  id: number;
  currentBodyWeightKg: number;
  targetGainRateMin: number;
  targetGainRateMax: number;
  startingCalories: number;
  proteinPerKg: number;
  fatPerKg: number;
  calorieAdjustmentStep: number;
  minimumSleepHours: number;
  minimumSteps: number;
  trainingDaysPerWeek: number;
};

export type RehabSetting = {
  id: number;
  surgeryDate: Date;
  shoulderStatus: "stable" | "mild_pain" | "irritated";
  kneeStatus: "stable" | "mild_pain" | "irritated";
  neckStatus: "stable" | "mild_pain" | "irritated";
  painLimitForTraining: number;
  deloadEveryNWeeks: number;
};

export type ExerciseLibrary = {
  id?: number;
  name: string;
  category: string;
  muscleGroup: string;
  rehabPhase: string;
  defaultSets: number;
  defaultReps: string;
  defaultRIR: string;
  painLimit: number;
  equipment?: string | null;
  notes?: string | null;
  contraindications?: string | null;
};

export type RehabCheckIn = {
  id?: number;
  date: Date;
  shoulderPain: number;
  kneePain: number;
  neckPain: number;
  sleepDisturbedByPain: boolean;
  rangeOfMotionWorse: boolean;
  nextDayPainWorse: boolean;
  notes?: string | null;
};
