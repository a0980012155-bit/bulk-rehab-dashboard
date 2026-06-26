"use client";

import { FormEvent } from "react";
import { format } from "date-fns";
import { Button, Card, Field } from "@/components/ui";
import { dateKey } from "@/lib/dates";
import { dateFromForm, numberOrNull, stringOrNull } from "@/lib/form-utils";
import { saveDailyLogOffline, saveRehabCheckInOffline } from "@/lib/offline-db";
import { useAppData, LoadingCard } from "@/lib/use-app-data";

export default function DailyLogPage() {
  const { data, loading, refresh } = useAppData();
  if (loading || !data) return <LoadingCard />;

  const logs = [...data.dailyLogs].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 14);
  const rehabCheckIns = data.rehabCheckIns.slice(0, 7);
  const latest = logs[0];
  const today = format(new Date(), "yyyy-MM-dd");

  async function handleDailySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await saveDailyLogOffline({
      date: dateFromForm(formData),
      morningWeightKg: numberOrNull(formData, "morningWeightKg"),
      waistCm: numberOrNull(formData, "waistCm"),
      calories: numberOrNull(formData, "calories"),
      proteinG: numberOrNull(formData, "proteinG"),
      carbsG: numberOrNull(formData, "carbsG"),
      fatG: numberOrNull(formData, "fatG"),
      sleepHours: numberOrNull(formData, "sleepHours"),
      stressLevel: numberOrNull(formData, "stressLevel"),
      sorenessLevel: numberOrNull(formData, "sorenessLevel"),
      hungerLevel: numberOrNull(formData, "hungerLevel"),
      steps: numberOrNull(formData, "steps"),
      trainedToday: formData.get("trainedToday") === "on",
      notes: stringOrNull(formData, "notes")
    });
    event.currentTarget.reset();
    await refresh();
  }

  async function handleRehabSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await saveRehabCheckInOffline({
      date: dateFromForm(formData),
      shoulderPain: Number(formData.get("shoulderPain") ?? 0),
      kneePain: Number(formData.get("kneePain") ?? 0),
      neckPain: Number(formData.get("neckPain") ?? 0),
      sleepDisturbedByPain: formData.get("sleepDisturbedByPain") === "on",
      rangeOfMotionWorse: formData.get("rangeOfMotionWorse") === "on",
      nextDayPainWorse: formData.get("nextDayPainWorse") === "on",
      notes: stringOrNull(formData, "notes")
    });
    event.currentTarget.reset();
    await refresh();
  }

  return (
    <main className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.9fr)]">
      <Card>
        <h2 className="mb-4 text-lg font-semibold">每日紀錄</h2>
        <form onSubmit={handleDailySubmit} className="grid gap-3 sm:grid-cols-2">
          <Field label="日期"><input name="date" type="date" defaultValue={today} /></Field>
          <Field label="空腹體重 kg"><input name="morningWeightKg" type="number" step="0.1" defaultValue={latest?.morningWeightKg ?? ""} /></Field>
          <Field label="腰圍 cm"><input name="waistCm" type="number" step="0.1" /></Field>
          <Field label="熱量 kcal"><input name="calories" type="number" inputMode="numeric" /></Field>
          <Field label="蛋白質 g"><input name="proteinG" type="number" step="0.1" /></Field>
          <Field label="碳水 g"><input name="carbsG" type="number" step="0.1" /></Field>
          <Field label="脂肪 g"><input name="fatG" type="number" step="0.1" /></Field>
          <Field label="睡眠時數"><input name="sleepHours" type="number" step="0.1" /></Field>
          <Field label="壓力 1-5"><input name="stressLevel" type="number" min="1" max="5" /></Field>
          <Field label="痠痛 1-5"><input name="sorenessLevel" type="number" min="1" max="5" /></Field>
          <Field label="飢餓感 1-5"><input name="hungerLevel" type="number" min="1" max="5" /></Field>
          <Field label="步數"><input name="steps" type="number" inputMode="numeric" /></Field>
          <label className="flex items-center gap-2 rounded-md border border-stone-200 bg-stone-50 px-3 py-2">
            <input className="h-4 w-4" name="trainedToday" type="checkbox" />
            今天有訓練
          </label>
          <Field label="備註" className="sm:col-span-2"><textarea name="notes" rows={3} /></Field>
          <div className="sm:col-span-2"><Button>儲存每日紀錄</Button></div>
        </form>
      </Card>

      <div className="space-y-5">
        <Card>
          <h2 className="mb-1 text-lg font-semibold">每日復健檢查</h2>
          <p className="mb-4 text-sm text-stone-500">以醫師與物理治療師指示為優先。</p>
          <form onSubmit={handleRehabSubmit} className="grid gap-3 sm:grid-cols-2">
            <Field label="日期"><input name="date" type="date" defaultValue={today} /></Field>
            <Field label="肩痛 0-10"><input name="shoulderPain" type="number" min="0" max="10" defaultValue="0" /></Field>
            <Field label="膝痛 0-10"><input name="kneePain" type="number" min="0" max="10" defaultValue="0" /></Field>
            <Field label="頸痛 0-10"><input name="neckPain" type="number" min="0" max="10" defaultValue="0" /></Field>
            <label className="flex items-center gap-2 rounded-md border border-stone-200 bg-stone-50 px-3 py-2"><input className="h-4 w-4" name="sleepDisturbedByPain" type="checkbox" />疼痛影響睡眠</label>
            <label className="flex items-center gap-2 rounded-md border border-stone-200 bg-stone-50 px-3 py-2"><input className="h-4 w-4" name="rangeOfMotionWorse" type="checkbox" />活動度變差</label>
            <label className="flex items-center gap-2 rounded-md border border-stone-200 bg-stone-50 px-3 py-2"><input className="h-4 w-4" name="nextDayPainWorse" type="checkbox" />隔天疼痛加重</label>
            <Field label="備註" className="sm:col-span-2"><textarea name="notes" rows={2} /></Field>
            <div className="sm:col-span-2"><Button>儲存復健檢查</Button></div>
          </form>
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold">最近紀錄</h2>
          <div className="overflow-x-auto">
            <table>
              <thead><tr><th>日期</th><th>體重</th><th>熱量</th><th>睡眠</th><th>復健痛感</th></tr></thead>
              <tbody>
                {logs.map((log) => {
                  const rehab = rehabCheckIns.find((item) => dateKey(item.date) === dateKey(log.date));
                  return (
                    <tr key={dateKey(log.date)}>
                      <td>{format(log.date, "MM/dd")}</td>
                      <td>{log.morningWeightKg ?? "-"}</td>
                      <td>{log.calories ?? "-"}</td>
                      <td>{log.sleepHours ?? "-"}</td>
                      <td>{rehab ? `肩${rehab.shoulderPain}/膝${rehab.kneePain}/頸${rehab.neckPain}` : "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </main>
  );
}
