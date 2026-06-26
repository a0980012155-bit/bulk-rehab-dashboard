import { eachWeekOfInterval, format, isWithinInterval } from "date-fns";
import { weekBounds } from "./dates";
import { getCalorieAdjustmentRecommendation } from "./recommendation";
import type { DailyLog, Setting, TrainingLog } from "./types";

const avg = (values: Array<number | null | undefined>) => {
  const clean = values.filter((value): value is number => typeof value === "number");
  if (clean.length === 0) return null;
  return clean.reduce((sum, value) => sum + value, 0) / clean.length;
};

const firstValue = (values: Array<number | null | undefined>) =>
  values.find((value): value is number => typeof value === "number") ?? null;

const lastValue = (values: Array<number | null | undefined>) =>
  [...values].reverse().find((value): value is number => typeof value === "number") ?? null;

export function calculateTrainingVolume(log: Pick<TrainingLog, "sets" | "reps" | "weightKg">) {
  return log.sets * log.reps * log.weightKg;
}

export function calculateWeightChangePercent(
  previousAverageWeight: number | null,
  currentAverageWeight: number | null
) {
  if (!previousAverageWeight || !currentAverageWeight) return null;
  return ((currentAverageWeight - previousAverageWeight) / previousAverageWeight) * 100;
}

export function summarizeCurrentWeek(
  dailyLogs: DailyLog[],
  trainingLogs: TrainingLog[],
  settings: Setting
) {
  const now = new Date();
  const bounds = weekBounds(now);
  const weekLogs = dailyLogs.filter((log) =>
    isWithinInterval(log.date, { start: bounds.start, end: bounds.end })
  );
  const lastWeekBounds = {
    start: new Date(bounds.start.getTime() - 7 * 24 * 60 * 60 * 1000),
    end: new Date(bounds.end.getTime() - 7 * 24 * 60 * 60 * 1000)
  };
  const previousLogs = dailyLogs.filter((log) =>
    isWithinInterval(log.date, lastWeekBounds)
  );

  const averageWeight = avg(weekLogs.map((log) => log.morningWeightKg));
  const previousAverageWeight = avg(previousLogs.map((log) => log.morningWeightKg));
  const weightChangePercent = calculateWeightChangePercent(previousAverageWeight, averageWeight);
  const waistChangeCm =
    firstValue(weekLogs.map((log) => log.waistCm)) !== null &&
    lastValue(weekLogs.map((log) => log.waistCm)) !== null
      ? Number(lastValue(weekLogs.map((log) => log.waistCm))) -
        Number(firstValue(weekLogs.map((log) => log.waistCm)))
      : null;

  return {
    currentWeight: lastValue(dailyLogs.map((log) => log.morningWeightKg)),
    sevenDayAverageWeight: avg(dailyLogs.slice(-7).map((log) => log.morningWeightKg)),
    weeklyWeightChangePercent: weightChangePercent,
    weeklyAverageCalories: avg(weekLogs.map((log) => log.calories)),
    weeklyAverageProtein: avg(weekLogs.map((log) => log.proteinG)),
    weeklyAverageSleep: avg(weekLogs.map((log) => log.sleepHours)),
    waistChangeCm,
    trainedDays: weekLogs.filter((log) => log.trainedToday).length,
    recommendation: getCalorieAdjustmentRecommendation({
      weeklyWeightChangePercent: weightChangePercent,
      waistChangeCm,
      averageSleepHours: avg(weekLogs.map((log) => log.sleepHours)),
      averageStressLevel: avg(weekLogs.map((log) => log.stressLevel)),
      trainedDays: weekLogs.filter((log) => log.trainedToday).length,
      targetGainRateMin: settings.targetGainRateMin,
      targetGainRateMax: settings.targetGainRateMax,
      minimumSleepHours: settings.minimumSleepHours,
      trainingDaysPerWeek: settings.trainingDaysPerWeek,
      calorieAdjustmentStep: settings.calorieAdjustmentStep
    }),
    weeklyTrainingVolume: trainingLogs
      .filter((log) => isWithinInterval(log.date, { start: bounds.start, end: bounds.end }))
      .reduce((sum, log) => sum + calculateTrainingVolume(log), 0)
  };
}

export function summarizeWeeks(
  dailyLogs: DailyLog[],
  trainingLogs: TrainingLog[],
  settings: Setting
) {
  if (dailyLogs.length === 0) return [];
  const start = dailyLogs[0].date;
  const end = dailyLogs[dailyLogs.length - 1].date;
  const weekStarts = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 });
  let previousAverageWeight: number | null = null;

  return weekStarts.map((weekStart) => {
    const bounds = weekBounds(weekStart);
    const weekLogs = dailyLogs.filter((log) =>
      isWithinInterval(log.date, { start: bounds.start, end: bounds.end })
    );
    const weekTraining = trainingLogs.filter((log) =>
      isWithinInterval(log.date, { start: bounds.start, end: bounds.end })
    );
    const averageWeight = avg(weekLogs.map((log) => log.morningWeightKg));
    const weightChangePercent = calculateWeightChangePercent(previousAverageWeight, averageWeight);
    previousAverageWeight = averageWeight ?? previousAverageWeight;

    const firstWaist = firstValue(weekLogs.map((log) => log.waistCm));
    const lastWaist = lastValue(weekLogs.map((log) => log.waistCm));
    const muscleSets = weekTraining.reduce<Record<string, number>>((acc, log) => {
      acc[log.muscleGroup] = (acc[log.muscleGroup] ?? 0) + log.sets;
      return acc;
    }, {});

    return {
      weekLabel: format(bounds.start, "MM/dd"),
      start: bounds.start,
      end: bounds.end,
      averageWeight,
      weightChangePercent,
      averageCalories: avg(weekLogs.map((log) => log.calories)),
      averageProtein: avg(weekLogs.map((log) => log.proteinG)),
      averageCarbs: avg(weekLogs.map((log) => log.carbsG)),
      averageFat: avg(weekLogs.map((log) => log.fatG)),
      averageSleep: avg(weekLogs.map((log) => log.sleepHours)),
      averageSteps: avg(weekLogs.map((log) => log.steps)),
      waistChangeCm: firstWaist !== null && lastWaist !== null ? lastWaist - firstWaist : null,
      muscleSets,
      recommendation: getCalorieAdjustmentRecommendation({
        weeklyWeightChangePercent: weightChangePercent,
        waistChangeCm: firstWaist !== null && lastWaist !== null ? lastWaist - firstWaist : null,
        averageSleepHours: avg(weekLogs.map((log) => log.sleepHours)),
        averageStressLevel: avg(weekLogs.map((log) => log.stressLevel)),
        trainedDays: weekLogs.filter((log) => log.trainedToday).length,
        targetGainRateMin: settings.targetGainRateMin,
        targetGainRateMax: settings.targetGainRateMax,
        minimumSleepHours: settings.minimumSleepHours,
        trainingDaysPerWeek: settings.trainingDaysPerWeek,
        calorieAdjustmentStep: settings.calorieAdjustmentStep
      })
    };
  });
}

export function toChartRows(dailyLogs: DailyLog[]) {
  return dailyLogs.map((log) => ({
    date: format(log.date, "MM/dd"),
    weight: log.morningWeightKg ?? null,
    calories: log.calories ?? null,
    waist: log.waistCm ?? null
  }));
}
