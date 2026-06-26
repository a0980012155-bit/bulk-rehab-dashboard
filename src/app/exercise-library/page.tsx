"use client";

import { Card } from "@/components/ui";
import { categoryLabels, phaseLabels } from "@/lib/rehab";
import { useAppData, LoadingCard } from "@/lib/use-app-data";

export default function ExerciseLibraryPage() {
  const { data, loading } = useAppData();
  if (loading || !data) return <LoadingCard />;

  const exercises = [...data.exerciseLibrary].sort((a, b) => `${a.rehabPhase}${a.category}${a.name}`.localeCompare(`${b.rehabPhase}${b.category}${b.name}`));

  return (
    <main className="space-y-5">
      <Card>
        <h2 className="mb-1 text-lg font-semibold">動作庫</h2>
        <p className="mb-4 text-sm text-stone-500">所有復健課表以醫師與物理治療師指示為優先。</p>
        <div className="overflow-x-auto">
          <table>
            <thead><tr><th>動作</th><th>分類</th><th>階段</th><th>組數</th><th>次數</th><th>RIR</th><th>疼痛上限</th><th>注意事項</th></tr></thead>
            <tbody>
              {exercises.map((exercise) => (
                <tr key={exercise.id ?? exercise.name}>
                  <td className="font-medium">{exercise.name}</td>
                  <td>{categoryLabels[exercise.category] ?? exercise.category}</td>
                  <td>{phaseLabels[exercise.rehabPhase] ?? exercise.rehabPhase}</td>
                  <td>{exercise.defaultSets}</td>
                  <td>{exercise.defaultReps}</td>
                  <td>{exercise.defaultRIR}</td>
                  <td>{exercise.painLimit}/10</td>
                  <td className="min-w-64">{exercise.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}
