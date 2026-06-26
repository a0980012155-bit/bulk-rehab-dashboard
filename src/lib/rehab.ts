import { differenceInCalendarWeeks, format } from "date-fns";
import type { ExerciseLibrary, RehabCheckIn, RehabSetting } from "./types";

export const statusLabels: Record<string, string> = {
  stable: "穩定",
  mild_pain: "輕微疼痛",
  irritated: "發炎/刺激中"
};

export const categoryLabels: Record<string, string> = {
  rehab: "復健",
  lower_body: "下肢",
  upper_body: "上肢",
  cardio: "有氧",
  mobility: "活動度",
  core: "核心"
};

export const phaseLabels: Record<string, string> = {
  week_8_12: "術後 8-12 週",
  week_12_16: "術後 12-16 週",
  week_16_plus: "術後 16 週以上",
  month_4_5_plus: "術後 4-5 個月以上"
};

export type RehabPhase = "week_8_12" | "week_12_16" | "week_16_plus" | "month_4_5_plus";

export function calculateRehabWeek(surgeryDate: Date, today = new Date()) {
  return Math.max(1, differenceInCalendarWeeks(today, surgeryDate, { weekStartsOn: 1 }) + 1);
}

export function getRehabPhase(week: number): RehabPhase {
  if (week < 12) return "week_8_12";
  if (week < 16) return "week_12_16";
  if (week < 20) return "week_16_plus";
  return "month_4_5_plus";
}

export function getPhaseGuidance(phase: RehabPhase) {
  const guidance: Record<RehabPhase, string[]> = {
    week_8_12: [
      "主軸：下肢、核心、低衝擊有氧、肩部復健。",
      "下肢每週 2 次，肩部復健/活動度每週 3-5 次，低衝擊有氧 2-3 次。",
      "上肢不要追求肌肥大，只做醫師或物理治療師允許的動作。"
    ],
    week_12_16: [
      "主軸：上肢低強度回歸。",
      "上肢每動作 2 組、15-20 下、RIR 5-10，疼痛不可超過 3/10。",
      "若隔天疼痛增加，下次減量或暫停同類動作。"
    ],
    week_16_plus: [
      "主軸：上肢逐步加組，但仍保守。",
      "三週漸進、一週降載；每週最多只增加一個變因。",
      "疼痛超過上限或隔天明顯惡化，回退一階段。"
    ],
    month_4_5_plus: [
      "主軸：較高強度恢復。",
      "需無明顯疼痛、活動度穩定，且醫師或物理治療師同意。",
      "仍避免突然回到高強度、高量或接近力竭。"
    ]
  };

  return guidance[phase];
}

export function isDeloadWeek(currentRehabWeek: number, deloadEveryNWeeks: number) {
  return currentRehabWeek % deloadEveryNWeeks === 0;
}

export function getSafetyReminders(
  setting: Pick<RehabSetting, "shoulderStatus" | "kneeStatus" | "neckStatus" | "painLimitForTraining">,
  checkIn?: RehabCheckIn | null
) {
  const reminders: string[] = ["所有復健課表以醫師與物理治療師指示為優先。"];
  const painLimit = setting.painLimitForTraining;

  if (checkIn) {
    if (
      checkIn.shoulderPain > painLimit ||
      checkIn.kneePain > painLimit ||
      checkIn.neckPain > painLimit
    ) {
      reminders.push("今日降低訓練量或改復健。");
    }
    if (checkIn.nextDayPainWorse) reminders.push("下次同類動作減量。");
    if (checkIn.sleepDisturbedByPain) reminders.push("恢復不足，不建議加重量。");
    if (checkIn.rangeOfMotionWorse) reminders.push("活動度變差，今天優先做溫和活動度與復健。");
  }

  if (setting.shoulderStatus === "irritated") {
    reminders.push("肩膀刺激中：不顯示上肢增肌課表，只保留復健、下肢與低衝擊有氧。");
  }
  if (setting.kneeStatus === "irritated") {
    reminders.push("膝蓋刺激中：下肢避開深屈曲、高衝擊與跳躍類動作。");
  }
  if (setting.neckStatus === "irritated") {
    reminders.push("頸椎刺激中：避免高軸向壓力、聳肩壓迫與重負荷過頭類動作。");
  }

  return reminders;
}

export function filterExercisesForSafety(
  exercises: ExerciseLibrary[],
  setting: Pick<RehabSetting, "shoulderStatus" | "kneeStatus" | "neckStatus">
) {
  return exercises.filter((exercise) => {
    const text = `${exercise.category} ${exercise.muscleGroup} ${exercise.name} ${exercise.contraindications ?? ""}`;
    if (setting.shoulderStatus === "irritated" && exercise.category === "upper_body") return false;
    if (
      setting.kneeStatus === "irritated" &&
      /(深屈曲|跳躍|高衝擊|跑|弓箭|深蹲到底)/.test(text)
    ) {
      return false;
    }
    if (
      setting.neckStatus === "irritated" &&
      /(高軸向|聳肩|過頭|槓鈴背蹲|肩推)/.test(text)
    ) {
      return false;
    }
    return true;
  });
}

export function buildTodayWorkoutPlan(
  exercises: ExerciseLibrary[],
  setting: RehabSetting,
  checkIn?: RehabCheckIn | null,
  today = new Date()
) {
  const currentWeek = calculateRehabWeek(setting.surgeryDate, today);
  const phase = getRehabPhase(currentWeek);
  const deload = isDeloadWeek(currentWeek, setting.deloadEveryNWeeks);
  const matching = exercises.filter((exercise) => exercise.rehabPhase === phase);
  const safeExercises = filterExercisesForSafety(matching, setting);
  const reminders = getSafetyReminders(setting, checkIn);

  return {
    dateLabel: format(today, "yyyy/MM/dd"),
    currentWeek,
    phase,
    isDeloadWeek: deload,
    guidance: getPhaseGuidance(phase),
    reminders: deload ? [...reminders, "本週為降載週：總量降 20-40%，不要加重量。"] : reminders,
    exercises: safeExercises
  };
}
