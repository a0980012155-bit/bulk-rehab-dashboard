"use client";

import { FormEvent } from "react";
import Link from "next/link";
import { Button, Card, Field, StatCard } from "@/components/ui";
import { exportAppData, saveSettingsOffline } from "@/lib/offline-db";
import { calculateMacroTargets } from "@/lib/nutrition";
import { useAppData, LoadingCard } from "@/lib/use-app-data";

export default function SettingsPage() {
  const { data, loading, refresh } = useAppData();
  if (loading || !data) return <LoadingCard />;

  const values = data.settings;
  const macros = calculateMacroTargets({
    bodyWeightKg: values.currentBodyWeightKg,
    calories: values.startingCalories,
    proteinPerKg: values.proteinPerKg,
    fatPerKg: values.fatPerKg
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await saveSettingsOffline({
      id: 1,
      currentBodyWeightKg: Number(formData.get("currentBodyWeightKg")),
      targetGainRateMin: Number(formData.get("targetGainRateMin")),
      targetGainRateMax: Number(formData.get("targetGainRateMax")),
      startingCalories: Number(formData.get("startingCalories")),
      proteinPerKg: Number(formData.get("proteinPerKg")),
      fatPerKg: Number(formData.get("fatPerKg")),
      calorieAdjustmentStep: Number(formData.get("calorieAdjustmentStep")),
      minimumSleepHours: Number(formData.get("minimumSleepHours")),
      minimumSteps: Number(formData.get("minimumSteps")),
      trainingDaysPerWeek: Number(formData.get("trainingDaysPerWeek"))
    });
    await refresh();
  }

  async function handleExport() {
    const json = await exportAppData();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bulk-dashboard-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <Card>
        <h2 className="mb-4 text-lg font-semibold">設定</h2>
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
          <Field label="目前體重 kg"><input name="currentBodyWeightKg" type="number" step="0.1" defaultValue={values.currentBodyWeightKg} /></Field>
          <Field label="目標增重下限 %"><input name="targetGainRateMin" type="number" step="0.01" defaultValue={values.targetGainRateMin} /></Field>
          <Field label="目標增重上限 %"><input name="targetGainRateMax" type="number" step="0.01" defaultValue={values.targetGainRateMax} /></Field>
          <Field label="起始熱量 kcal"><input name="startingCalories" type="number" defaultValue={values.startingCalories} /></Field>
          <Field label="蛋白質 g/kg"><input name="proteinPerKg" type="number" step="0.1" defaultValue={values.proteinPerKg} /></Field>
          <Field label="脂肪 g/kg"><input name="fatPerKg" type="number" step="0.1" defaultValue={values.fatPerKg} /></Field>
          <Field label="熱量調整幅度 kcal"><input name="calorieAdjustmentStep" type="number" defaultValue={values.calorieAdjustmentStep} /></Field>
          <Field label="最低睡眠時數"><input name="minimumSleepHours" type="number" step="0.1" defaultValue={values.minimumSleepHours} /></Field>
          <Field label="最低步數"><input name="minimumSteps" type="number" defaultValue={values.minimumSteps} /></Field>
          <Field label="每週訓練天數"><input name="trainingDaysPerWeek" type="number" min="1" max="7" defaultValue={values.trainingDaysPerWeek} /></Field>
          <div className="flex gap-2 sm:col-span-2"><Button>儲存設定</Button><button type="button" onClick={handleExport} className="rounded-md border border-stone-300 px-4 py-2 text-sm font-semibold">匯出備份</button></div>
        </form>
      </Card>

      <div className="grid gap-3">
        <StatCard label="蛋白質目標" value={`${macros.proteinTargetG} g`} />
        <StatCard label="脂肪目標" value={`${macros.fatTargetG} g`} />
        <StatCard label="碳水目標" value={`${macros.carbsTargetG} g`} />
        <Card>
          <p className="text-sm text-stone-500">不知道怎麼用最順？</p>
          <Link href="/guide" className="mt-2 inline-flex rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">
            打開使用指南
          </Link>
        </Card>
      </div>
    </main>
  );
}
