"use client";

import { DashboardCharts } from "@/components/charts";
import { Card, StatCard } from "@/components/ui";
import { dateKey, parseDateOnly } from "@/lib/dates";
import { useAppData, LoadingCard } from "@/lib/use-app-data";
import { summarizeCurrentWeek, toChartRows } from "@/lib/metrics";
import { calculateMacroTargets, percentage } from "@/lib/nutrition";
import { buildTodayWorkoutPlan, phaseLabels, statusLabels } from "@/lib/rehab";

const fmt = (value: number | null | undefined, digits = 1) =>
  typeof value === "number" ? value.toFixed(digits) : "尚無資料";

export default function DashboardPage() {
  const { data, loading } = useAppData();
  if (loading || !data) return <LoadingCard />;

  const { settings, dailyLogs, trainingLogs, rehabSetting, exerciseLibrary, rehabCheckIns } = data;
  const today = parseDateOnly(dateKey(new Date()));
  const rehabCheckIn = rehabCheckIns.find((item) => dateKey(item.date) === dateKey(today)) ?? null;
  const summary = summarizeCurrentWeek(dailyLogs, trainingLogs, settings);
  const macros = calculateMacroTargets({
    bodyWeightKg: summary.currentWeight ?? settings.currentBodyWeightKg,
    calories: settings.startingCalories,
    proteinPerKg: settings.proteinPerKg,
    fatPerKg: settings.fatPerKg
  });
  const proteinRate = percentage(summary.weeklyAverageProtein, macros.proteinTargetG);
  const plan = buildTodayWorkoutPlan(exerciseLibrary, rehabSetting, rehabCheckIn, today);

  return (
    <main className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="目前體重" value={`${fmt(summary.currentWeight)} kg`} />
        <StatCard label="7 日平均體重" value={`${fmt(summary.sevenDayAverageWeight)} kg`} />
        <StatCard label="本週體重變化" value={`${fmt(summary.weeklyWeightChangePercent)} %`} />
        <StatCard label="本週平均熱量" value={`${fmt(summary.weeklyAverageCalories, 0)} kcal`} />
        <StatCard label="蛋白質達成率" value={`${proteinRate} %`} hint={`目標 ${macros.proteinTargetG} g`} />
        <StatCard label="平均睡眠" value={`${fmt(summary.weeklyAverageSleep)} 小時`} />
        <StatCard label="腰圍變化" value={`${fmt(summary.waistChangeCm)} cm`} />
        <StatCard label="本週訓練量" value={`${fmt(summary.weeklyTrainingVolume, 0)} kg`} />
      </div>

      <Card className="border-l-4 border-l-coral">
        <p className="text-sm font-medium text-stone-500">下週熱量調整建議</p>
        <p className="mt-2 text-lg font-semibold">{summary.recommendation.message}</p>
      </Card>

      <Card>
        <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div>
            <p className="text-sm font-medium text-stone-500">今日復健安全</p>
            <p className="mt-2 text-xl font-semibold">術後第 {plan.currentWeek} 週</p>
            <p className="text-sm text-stone-600">{phaseLabels[plan.phase]} · {plan.isDeloadWeek ? "降載週" : "漸進週"}</p>
            <p className="mt-2 text-xs text-stone-500">
              肩 {statusLabels[rehabSetting.shoulderStatus]}、膝 {statusLabels[rehabSetting.kneeStatus]}、頸 {statusLabels[rehabSetting.neckStatus]}
            </p>
          </div>
          <div className="grid gap-2">
            {plan.reminders.slice(0, 3).map((reminder) => (
              <p key={reminder} className="rounded-md bg-oat/70 px-3 py-2 text-sm">{reminder}</p>
            ))}
          </div>
        </div>
      </Card>

      <DashboardCharts data={toChartRows(dailyLogs.slice(-30))} />
    </main>
  );
}
