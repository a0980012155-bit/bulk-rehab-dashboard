import { addDays, subDays, subWeeks } from "date-fns";
import type { DailyLog, ExerciseLibrary, RehabCheckIn, RehabSetting, Setting, TrainingLog } from "./types";

export const defaultSetting: Setting = {
  id: 1,
  currentBodyWeightKg: 84,
  targetGainRateMin: 0.25,
  targetGainRateMax: 0.5,
  startingCalories: 2850,
  proteinPerKg: 1.8,
  fatPerKg: 0.8,
  calorieAdjustmentStep: 125,
  minimumSleepHours: 6.5,
  minimumSteps: 8000,
  trainingDaysPerWeek: 4
};

export const defaultRehabSetting: RehabSetting = {
  id: 1,
  surgeryDate: subWeeks(new Date(), 13),
  shoulderStatus: "stable",
  kneeStatus: "mild_pain",
  neckStatus: "stable",
  painLimitForTraining: 3,
  deloadEveryNWeeks: 4
};

export const defaultExerciseLibrary: ExerciseLibrary[] = [
  { name: "鐘擺運動", category: "rehab", muscleGroup: "肩", rehabPhase: "week_8_12", defaultSets: 2, defaultReps: "30-45 秒", defaultRIR: "10", painLimit: 3, equipment: "徒手", notes: "溫和、不聳肩，保持疼痛低於上限。", contraindications: "肩痛升高或活動度明顯變差時暫緩" },
  { name: "肩胛後收控制", category: "rehab", muscleGroup: "肩胛", rehabPhase: "week_8_12", defaultSets: 2, defaultReps: "12-15", defaultRIR: "8-10", painLimit: 3, equipment: "徒手", notes: "專注肩胛往後下方，避免用脖子代償。", contraindications: "頸椎刺激中若出現緊繃加劇則暫停" },
  { name: "坐姿腳踏車", category: "cardio", muscleGroup: "心肺", rehabPhase: "week_8_12", defaultSets: 1, defaultReps: "15-25 分鐘", defaultRIR: "輕鬆", painLimit: 3, equipment: "腳踏車", notes: "低衝擊有氧，能講話的強度。", contraindications: "膝痛升高時降低阻力" },
  { name: "箱式深蹲", category: "lower_body", muscleGroup: "腿", rehabPhase: "week_8_12", defaultSets: 3, defaultReps: "8-12", defaultRIR: "4-6", painLimit: 3, equipment: "箱/椅", notes: "深度保守，避免深屈曲。", contraindications: "膝蓋 irritated、深屈曲疼痛時暫緩" },
  { name: "死蟲", category: "core", muscleGroup: "核心", rehabPhase: "week_8_12", defaultSets: 2, defaultReps: "8-10/邊", defaultRIR: "5-8", painLimit: 3, equipment: "徒手", notes: "保持肋骨下收，肩膀不要出力。", contraindications: "肩或頸代償明顯時縮小動作" },
  { name: "彈力帶划船", category: "upper_body", muscleGroup: "背", rehabPhase: "week_12_16", defaultSets: 2, defaultReps: "15-20", defaultRIR: "5-10", painLimit: 3, equipment: "彈力帶", notes: "低強度回歸，手肘不要拉太後面。", contraindications: "肩痛超過 3/10 或隔天變痛" },
  { name: "牆面伏地挺身", category: "upper_body", muscleGroup: "胸", rehabPhase: "week_12_16", defaultSets: 2, defaultReps: "15-20", defaultRIR: "5-10", painLimit: 3, equipment: "牆面", notes: "角度越直越輕鬆，肩前側不夾擠。", contraindications: "肩膀 irritated 時暫緩" },
  { name: "滑輪外旋等長", category: "rehab", muscleGroup: "旋轉肌群", rehabPhase: "week_12_16", defaultSets: 2, defaultReps: "10 秒 x 6", defaultRIR: "8-10", painLimit: 3, equipment: "彈力帶", notes: "等長收縮，力道小而穩。", contraindications: "疼痛或不穩定感增加" },
  { name: "腿推機", category: "lower_body", muscleGroup: "腿", rehabPhase: "week_12_16", defaultSets: 3, defaultReps: "10-15", defaultRIR: "3-5", painLimit: 3, equipment: "腿推機", notes: "腳位穩定，避免過深。", contraindications: "膝蓋 irritated 或深屈曲疼痛時改輕量短行程" },
  { name: "胸托划船", category: "upper_body", muscleGroup: "背", rehabPhase: "week_16_plus", defaultSets: 2, defaultReps: "12-15", defaultRIR: "4-6", painLimit: 3, equipment: "器械/啞鈴", notes: "胸托降低頸椎與下背負擔。", contraindications: "頸椎 irritated 或肩痛升高時減量" },
  { name: "地雷管推", category: "upper_body", muscleGroup: "肩/胸", rehabPhase: "week_16_plus", defaultSets: 2, defaultReps: "10-12", defaultRIR: "4-6", painLimit: 3, equipment: "地雷管", notes: "較友善的上推角度，不追求力竭。", contraindications: "過頭疼痛、肩夾擠或頸椎刺激" },
  { name: "羅馬尼亞硬舉", category: "lower_body", muscleGroup: "腿後側", rehabPhase: "week_16_plus", defaultSets: 3, defaultReps: "8-12", defaultRIR: "3-5", painLimit: 3, equipment: "啞鈴", notes: "脊椎中立，重量保守。", contraindications: "頸椎 irritated 時避免聳肩抓重" },
  { name: "機械胸推", category: "upper_body", muscleGroup: "胸", rehabPhase: "month_4_5_plus", defaultSets: 3, defaultReps: "8-12", defaultRIR: "3-5", painLimit: 3, equipment: "機械式器材", notes: "需醫師或物理治療師同意後再提高強度。", contraindications: "肩痛、活動度不穩或隔天惡化" },
  { name: "滑輪下拉", category: "upper_body", muscleGroup: "背", rehabPhase: "month_4_5_plus", defaultSets: 3, defaultReps: "10-12", defaultRIR: "3-5", painLimit: 3, equipment: "滑輪", notes: "避免聳肩與頸部代償。", contraindications: "頸椎 irritated 或肩夾擠" },
  { name: "橢圓機", category: "cardio", muscleGroup: "心肺", rehabPhase: "month_4_5_plus", defaultSets: 1, defaultReps: "20-30 分鐘", defaultRIR: "輕中等", painLimit: 3, equipment: "橢圓機", notes: "維持低衝擊，配合恢復狀態。", contraindications: "膝痛或肩扶把疼痛時調整" }
];

export function createSeedLogs() {
  const dailyLogs: DailyLog[] = [];
  const trainingLogs: TrainingLog[] = [];
  const rehabCheckIns: RehabCheckIn[] = [];
  const start = subDays(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()), 20);
  const muscleGroups = ["chest", "back", "legs", "shoulders", "biceps", "triceps", "core"];
  const exercises = ["槓鈴臥推", "滑輪下拉", "深蹲", "啞鈴肩推", "啞鈴彎舉", "三頭下壓", "捲腹"];

  for (let index = 0; index < 21; index += 1) {
    const date = addDays(start, index);
    const trainedToday = [1, 3, 5, 6].includes(date.getDay());
    dailyLogs.push({
      date,
      morningWeightKg: Number((83.6 + index * 0.035 + Math.sin(index) * 0.12).toFixed(1)),
      waistCm: Number((83 + index * 0.025 + Math.cos(index / 2) * 0.1).toFixed(1)),
      calories: 2790 + (index % 5) * 35,
      proteinG: 150 + (index % 4) * 6,
      carbsG: 340 + (index % 6) * 8,
      fatG: 72 + (index % 3) * 4,
      sleepHours: Number((6.3 + (index % 5) * 0.25).toFixed(1)),
      stressLevel: 2 + (index % 3),
      sorenessLevel: 2 + (index % 4),
      hungerLevel: 2 + (index % 3),
      steps: 7600 + (index % 6) * 650,
      trainedToday,
      notes: trainedToday ? "訓練日，食慾不錯" : "休息日"
    });

    if (trainedToday) {
      for (let j = 0; j < 3; j += 1) {
        const pick = (index + j) % muscleGroups.length;
        trainingLogs.push({
          date,
          exercise: exercises[pick],
          muscleGroup: muscleGroups[pick],
          sets: 3 + (j % 2),
          reps: 8 + j * 2,
          weightKg: 40 + pick * 7.5,
          rir: 1.5 + (j % 2),
          rpe: 8,
          painLevel: j === 0 ? 0 : 1,
          notes: "seed 範例"
        });
      }
    }

    rehabCheckIns.push({
      date,
      shoulderPain: index % 9 === 0 ? 3 : 1,
      kneePain: index % 7 === 0 ? 2 : 1,
      neckPain: index % 8 === 0 ? 2 : 0,
      sleepDisturbedByPain: index % 10 === 0,
      rangeOfMotionWorse: false,
      nextDayPainWorse: index % 11 === 0,
      notes: "seed 復健檢查"
    });
  }

  return { dailyLogs, trainingLogs, rehabCheckIns };
}
