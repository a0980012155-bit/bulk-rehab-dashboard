"use client";

import { format } from "date-fns";
import { Card } from "@/components/ui";
import { summarizeWeeks } from "@/lib/metrics";
import { muscleGroupLabels } from "@/lib/muscle-groups";
import { useAppData, LoadingCard } from "@/lib/use-app-data";

const show = (value: number | null | undefined, digits = 1) =>
  typeof value === "number" ? value.toFixed(digits) : "-";

export default function WeeklyReviewPage() {
  const { data, loading } = useAppData();
  if (loading || !data) return <LoadingCard />;

  const weeks = summarizeWeeks(data.dailyLogs, data.trainingLogs, data.settings).reverse();

  return (
    <main className="space-y-5">
      <Card>
        <h2 className="mb-4 text-lg font-semibold">每週回顧</h2>
        <div className="overflow-x-auto">
          <table>
            <thead><tr><th>週期</th><th>平均體重</th><th>變化 %</th><th>熱量</th><th>蛋白</th><th>碳水</th><th>脂肪</th><th>睡眠</th><th>步數</th><th>腰圍</th><th>建議</th></tr></thead>
            <tbody>
              {weeks.map((week) => (
                <tr key={week.weekLabel}>
                  <td>{format(week.start, "MM/dd")} - {format(week.end, "MM/dd")}</td>
                  <td>{show(week.averageWeight)} kg</td>
                  <td>{show(week.weightChangePercent)}%</td>
                  <td>{show(week.averageCalories, 0)}</td>
                  <td>{show(week.averageProtein, 0)}g</td>
                  <td>{show(week.averageCarbs, 0)}g</td>
                  <td>{show(week.averageFat, 0)}g</td>
                  <td>{show(week.averageSleep)}</td>
                  <td>{show(week.averageSteps, 0)}</td>
                  <td>{show(week.waistChangeCm)}cm</td>
                  <td className="min-w-64">{week.recommendation.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {weeks.map((week) => (
          <Card key={`${week.weekLabel}-sets`}>
            <h3 className="mb-3 font-semibold">{format(week.start, "MM/dd")} 肌群週訓練組數</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {Object.entries(muscleGroupLabels).map(([key, label]) => (
                <div key={key} className="flex justify-between rounded-md bg-stone-50 px-3 py-2"><span>{label}</span><strong>{week.muscleSets[key] ?? 0} 組</strong></div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}
