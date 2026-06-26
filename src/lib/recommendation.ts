export type CalorieRecommendationInput = {
  weeklyWeightChangePercent: number | null;
  waistChangeCm: number | null;
  averageSleepHours: number | null;
  averageStressLevel: number | null;
  trainedDays: number;
  targetGainRateMin: number;
  targetGainRateMax: number;
  minimumSleepHours: number;
  trainingDaysPerWeek: number;
  calorieAdjustmentStep: number;
};

export type CalorieRecommendation = {
  direction: "increase" | "decrease" | "maintain" | "recover" | "insufficient-data";
  adjustmentKcal: number;
  message: string;
};

export function getCalorieAdjustmentRecommendation(
  input: CalorieRecommendationInput
): CalorieRecommendation {
  const change = input.weeklyWeightChangePercent;
  if (change === null || Number.isNaN(change)) {
    return {
      direction: "insufficient-data",
      adjustmentKcal: 0,
      message: "資料還不夠，先累積至少兩週紀錄。"
    };
  }

  const sleepOk =
    input.averageSleepHours !== null &&
    input.averageSleepHours >= input.minimumSleepHours;
  const stressHigh =
    input.averageStressLevel !== null && input.averageStressLevel >= 4;
  const trainingCompleted = input.trainedDays >= input.trainingDaysPerWeek;
  const waistFast = input.waistChangeCm !== null && input.waistChangeCm > 0.7;

  if (change < input.targetGainRateMin) {
    if (!sleepOk || stressHigh) {
      return {
        direction: "recover",
        adjustmentKcal: 0,
        message: "體重增幅偏低，但恢復狀態不足，先改善睡眠與壓力，不急著加熱量。"
      };
    }

    if (trainingCompleted) {
      return {
        direction: "increase",
        adjustmentKcal: input.calorieAdjustmentStep,
        message: `本週增重低於目標且恢復可接受，下週每日 +${input.calorieAdjustmentStep} kcal。`
      };
    }
  }

  if (change > input.targetGainRateMax && waistFast) {
    return {
      direction: "decrease",
      adjustmentKcal: -input.calorieAdjustmentStep,
      message: `體重與腰圍上升偏快，下週每日 -${input.calorieAdjustmentStep} kcal。`
    };
  }

  if (change >= input.targetGainRateMin && change <= input.targetGainRateMax) {
    return {
      direction: "maintain",
      adjustmentKcal: 0,
      message: "增重速度落在目標區間，維持目前熱量。"
    };
  }

  return {
    direction: "maintain",
    adjustmentKcal: 0,
    message: "先維持熱量，觀察下一週趨勢。"
  };
}
