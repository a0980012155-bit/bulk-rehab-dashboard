"use client";

import { FormEvent } from "react";
import { format } from "date-fns";
import { Button, Card, Field, StatCard } from "@/components/ui";
import { parseDateOnly } from "@/lib/dates";
import { saveRehabSettingsOffline } from "@/lib/offline-db";
import { calculateRehabWeek, statusLabels } from "@/lib/rehab";
import { useAppData, LoadingCard } from "@/lib/use-app-data";

const statusOptions = Object.entries(statusLabels);

export default function RehabSettingsPage() {
  const { data, loading, refresh } = useAppData();
  if (loading || !data) return <LoadingCard />;

  const values = data.rehabSetting;
  const currentWeek = calculateRehabWeek(values.surgeryDate);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await saveRehabSettingsOffline({
      id: 1,
      surgeryDate: parseDateOnly(String(formData.get("surgeryDate"))),
      shoulderStatus: String(formData.get("shoulderStatus")) as "stable" | "mild_pain" | "irritated",
      kneeStatus: String(formData.get("kneeStatus")) as "stable" | "mild_pain" | "irritated",
      neckStatus: String(formData.get("neckStatus")) as "stable" | "mild_pain" | "irritated",
      painLimitForTraining: Number(formData.get("painLimitForTraining")),
      deloadEveryNWeeks: Number(formData.get("deloadEveryNWeeks"))
    });
    await refresh();
  }

  return (
    <main className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <Card>
        <h2 className="mb-1 text-lg font-semibold">復健設定</h2>
        <p className="mb-4 text-sm text-stone-500">以醫師與物理治療師指示為優先。</p>
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
          <Field label="手術日期"><input name="surgeryDate" type="date" defaultValue={format(values.surgeryDate, "yyyy-MM-dd")} /></Field>
          <Field label="肩膀狀態"><select name="shoulderStatus" defaultValue={values.shoulderStatus}>{statusOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field>
          <Field label="膝蓋狀態"><select name="kneeStatus" defaultValue={values.kneeStatus}>{statusOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field>
          <Field label="頸椎狀態"><select name="neckStatus" defaultValue={values.neckStatus}>{statusOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field>
          <Field label="訓練疼痛上限 0-10"><input name="painLimitForTraining" type="number" min="0" max="10" defaultValue={values.painLimitForTraining} /></Field>
          <Field label="每 N 週降載"><input name="deloadEveryNWeeks" type="number" min="2" max="8" defaultValue={values.deloadEveryNWeeks} /></Field>
          <div className="sm:col-span-2"><Button>儲存復健設定</Button></div>
        </form>
      </Card>

      <div className="grid gap-3">
        <StatCard label="目前術後週數" value={`第 ${currentWeek} 週`} />
        <StatCard label="疼痛上限" value={`${values.painLimitForTraining}/10`} />
        <StatCard label="降載節奏" value={`每 ${values.deloadEveryNWeeks} 週`} hint="三週漸進、一週降載" />
      </div>
    </main>
  );
}
