"use client";

import { FormEvent } from "react";
import { format } from "date-fns";
import { Button, Card, Field } from "@/components/ui";
import { dateFromForm, numberOrNull, stringOrNull } from "@/lib/form-utils";
import { saveTrainingLogOffline } from "@/lib/offline-db";
import { calculateTrainingVolume } from "@/lib/metrics";
import { muscleGroupLabels, muscleGroupOptions } from "@/lib/muscle-groups";
import { useAppData, LoadingCard } from "@/lib/use-app-data";

export default function TrainingLogPage() {
  const { data, loading, refresh } = useAppData();
  if (loading || !data) return <LoadingCard />;

  const logs = data.trainingLogs.slice(0, 20);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await saveTrainingLogOffline({
      date: dateFromForm(formData),
      exercise: String(formData.get("exercise") ?? ""),
      muscleGroup: String(formData.get("muscleGroup") ?? "chest"),
      sets: Number(formData.get("sets") ?? 1),
      reps: Number(formData.get("reps") ?? 1),
      weightKg: Number(formData.get("weightKg") ?? 0),
      rir: numberOrNull(formData, "rir"),
      rpe: numberOrNull(formData, "rpe"),
      painLevel: numberOrNull(formData, "painLevel"),
      notes: stringOrNull(formData, "notes")
    });
    event.currentTarget.reset();
    await refresh();
  }

  return (
    <main className="grid gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(480px,1fr)]">
      <Card>
        <h2 className="mb-4 text-lg font-semibold">訓練紀錄</h2>
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
          <Field label="日期"><input name="date" type="date" defaultValue={format(new Date(), "yyyy-MM-dd")} /></Field>
          <Field label="動作名稱"><input name="exercise" placeholder="例如：槓鈴臥推" required /></Field>
          <Field label="肌群">
            <select name="muscleGroup">
              {muscleGroupOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </Field>
          <Field label="組數"><input name="sets" type="number" min="1" defaultValue="3" /></Field>
          <Field label="次數"><input name="reps" type="number" min="1" defaultValue="8" /></Field>
          <Field label="重量 kg"><input name="weightKg" type="number" step="0.5" defaultValue="0" /></Field>
          <Field label="RIR"><input name="rir" type="number" step="0.5" /></Field>
          <Field label="RPE"><input name="rpe" type="number" step="0.5" /></Field>
          <Field label="疼痛 0-10"><input name="painLevel" type="number" min="0" max="10" /></Field>
          <Field label="備註" className="sm:col-span-2"><textarea name="notes" rows={3} /></Field>
          <div className="sm:col-span-2"><Button>新增訓練紀錄</Button></div>
        </form>
      </Card>

      <Card>
        <h2 className="mb-4 text-lg font-semibold">最近訓練</h2>
        <div className="overflow-x-auto">
          <table>
            <thead><tr><th>日期</th><th>動作</th><th>肌群</th><th>組x次x重</th><th>Volume</th><th>RIR</th></tr></thead>
            <tbody>
              {logs.map((log, index) => (
                <tr key={`${log.exercise}-${index}`}>
                  <td>{format(log.date, "MM/dd")}</td>
                  <td>{log.exercise}</td>
                  <td>{muscleGroupLabels[log.muscleGroup]}</td>
                  <td>{log.sets}x{log.reps}x{log.weightKg}</td>
                  <td>{Math.round(calculateTrainingVolume(log))}</td>
                  <td>{log.rir ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}
