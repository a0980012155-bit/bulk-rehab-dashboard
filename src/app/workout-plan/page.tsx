"use client";

import { format } from "date-fns";
import { AlertTriangle, BadgeCheck, CalendarDays } from "lucide-react";
import { Card } from "@/components/ui";
import { dateKey, parseDateOnly } from "@/lib/dates";
import { buildTodayWorkoutPlan, categoryLabels, phaseLabels, statusLabels } from "@/lib/rehab";
import { useAppData, LoadingCard } from "@/lib/use-app-data";

export default function WorkoutPlanPage() {
  const { data, loading } = useAppData();
  if (loading || !data) return <LoadingCard />;

  const today = parseDateOnly(dateKey(new Date()));
  const checkIn = data.rehabCheckIns.find((item) => dateKey(item.date) === dateKey(today)) ?? null;
  const plan = buildTodayWorkoutPlan(data.exerciseLibrary, data.rehabSetting, checkIn, today);

  return (
    <main className="space-y-5">
      <Card className="border-l-4 border-l-coral">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm text-stone-500">今日課表</p>
            <h2 className="mt-1 text-2xl font-semibold">{phaseLabels[plan.phase]}</h2>
            <p className="mt-2 text-sm text-stone-600">以醫師與物理治療師指示為優先。這不是醫療診斷工具。</p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm sm:min-w-72">
            <div className="rounded-md bg-stone-50 p-3"><CalendarDays size={16} /><p className="mt-1 font-semibold">術後第 {plan.currentWeek} 週</p></div>
            <div className="rounded-md bg-stone-50 p-3"><BadgeCheck size={16} /><p className="mt-1 font-semibold">{plan.isDeloadWeek ? "降載週" : "漸進週"}</p></div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <h3 className="mb-3 font-semibold">安全提醒</h3>
            <div className="space-y-2">
              {plan.reminders.map((reminder) => (
                <div key={reminder} className="flex gap-2 rounded-md bg-oat/60 p-3 text-sm">
                  <AlertTriangle className="mt-0.5 shrink-0 text-coral" size={16} />
                  <span>{reminder}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="mb-3 font-semibold">目前狀態</h3>
            <div className="grid gap-2 text-sm">
              <div className="flex justify-between"><span>肩膀</span><strong>{statusLabels[data.rehabSetting.shoulderStatus]}</strong></div>
              <div className="flex justify-between"><span>膝蓋</span><strong>{statusLabels[data.rehabSetting.kneeStatus]}</strong></div>
              <div className="flex justify-between"><span>頸椎</span><strong>{statusLabels[data.rehabSetting.neckStatus]}</strong></div>
              <div className="flex justify-between"><span>疼痛上限</span><strong>{data.rehabSetting.painLimitForTraining}/10</strong></div>
              {checkIn ? <div className="mt-2 rounded-md bg-stone-50 p-2 text-stone-600">今日檢查：肩 {checkIn.shoulderPain}、膝 {checkIn.kneePain}、頸 {checkIn.neckPain}，{format(checkIn.date, "MM/dd")}</div> : null}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <h3 className="mb-3 font-semibold">階段原則</h3>
            <div className="grid gap-2">{plan.guidance.map((item) => <p key={item} className="rounded-md bg-stone-50 px-3 py-2 text-sm">{item}</p>)}</div>
          </Card>

          <div className="grid gap-3 md:grid-cols-2">
            {plan.exercises.map((exercise) => (
              <Card key={exercise.id ?? exercise.name}>
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div><p className="text-xs font-medium text-moss">{categoryLabels[exercise.category]}</p><h3 className="text-lg font-semibold">{exercise.name}</h3></div>
                  <span className="rounded-md bg-stone-100 px-2 py-1 text-xs">{exercise.muscleGroup}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-sm">
                  <div className="rounded-md bg-stone-50 p-2"><p className="text-stone-500">組數</p><strong>{exercise.defaultSets}</strong></div>
                  <div className="rounded-md bg-stone-50 p-2"><p className="text-stone-500">次數</p><strong>{exercise.defaultReps}</strong></div>
                  <div className="rounded-md bg-stone-50 p-2"><p className="text-stone-500">RIR</p><strong>{exercise.defaultRIR}</strong></div>
                </div>
                <p className="mt-3 text-sm text-stone-600">{exercise.notes}</p>
                {exercise.contraindications ? <p className="mt-2 text-xs text-coral">暫緩條件：{exercise.contraindications}</p> : null}
              </Card>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
