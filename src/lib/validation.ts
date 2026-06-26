import { z } from "zod";

const optionalNumber = z.preprocess(
  (value) => (value === "" || value === null ? undefined : Number(value)),
  z.number().finite().optional()
);

const optionalInt = z.preprocess(
  (value) => (value === "" || value === null ? undefined : Number(value)),
  z.number().int().optional()
);

export const dailyLogSchema = z.object({
  date: z.string().min(1),
  morningWeightKg: optionalNumber,
  waistCm: optionalNumber,
  calories: optionalInt,
  proteinG: optionalNumber,
  carbsG: optionalNumber,
  fatG: optionalNumber,
  sleepHours: optionalNumber,
  stressLevel: optionalInt.refine((v) => v === undefined || (v >= 1 && v <= 5)),
  sorenessLevel: optionalInt.refine((v) => v === undefined || (v >= 1 && v <= 5)),
  hungerLevel: optionalInt.refine((v) => v === undefined || (v >= 1 && v <= 5)),
  steps: optionalInt,
  trainedToday: z.preprocess((value) => value === "on" || value === true, z.boolean()),
  notes: z.string().optional()
});

export const trainingLogSchema = z.object({
  date: z.string().min(1),
  exercise: z.string().min(1, "請輸入動作名稱"),
  muscleGroup: z.enum(["chest", "back", "legs", "shoulders", "biceps", "triceps", "core"]),
  sets: z.coerce.number().int().min(1),
  reps: z.coerce.number().int().min(1),
  weightKg: z.coerce.number().min(0),
  rir: optionalNumber,
  rpe: optionalNumber,
  painLevel: optionalInt.refine((v) => v === undefined || (v >= 0 && v <= 10)),
  notes: z.string().optional()
});

export const settingsSchema = z.object({
  currentBodyWeightKg: z.coerce.number().positive(),
  targetGainRateMin: z.coerce.number().positive(),
  targetGainRateMax: z.coerce.number().positive(),
  startingCalories: z.coerce.number().int().positive(),
  proteinPerKg: z.coerce.number().positive(),
  fatPerKg: z.coerce.number().positive(),
  calorieAdjustmentStep: z.coerce.number().int().positive(),
  minimumSleepHours: z.coerce.number().positive(),
  minimumSteps: z.coerce.number().int().nonnegative(),
  trainingDaysPerWeek: z.coerce.number().int().min(1).max(7)
});

export const rehabSettingsSchema = z.object({
  surgeryDate: z.string().min(1),
  shoulderStatus: z.enum(["stable", "mild_pain", "irritated"]),
  kneeStatus: z.enum(["stable", "mild_pain", "irritated"]),
  neckStatus: z.enum(["stable", "mild_pain", "irritated"]),
  painLimitForTraining: z.coerce.number().int().min(0).max(10),
  deloadEveryNWeeks: z.coerce.number().int().min(2).max(8)
});

export const rehabCheckInSchema = z.object({
  date: z.string().min(1),
  shoulderPain: z.coerce.number().int().min(0).max(10),
  kneePain: z.coerce.number().int().min(0).max(10),
  neckPain: z.coerce.number().int().min(0).max(10),
  sleepDisturbedByPain: z.preprocess((value) => value === "on" || value === true, z.boolean()),
  rangeOfMotionWorse: z.preprocess((value) => value === "on" || value === true, z.boolean()),
  nextDayPainWorse: z.preprocess((value) => value === "on" || value === true, z.boolean()),
  notes: z.string().optional()
});
