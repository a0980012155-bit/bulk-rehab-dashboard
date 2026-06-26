import Link from "next/link";
import { Card } from "@/components/ui";

const sections = [
  {
    title: "第一次使用",
    items: [
      "先到「設定」填目前體重、起始熱量、蛋白質與脂肪目標。",
      "再到「復健設定」填手術日期、肩膀/膝蓋/頸椎狀態與疼痛上限。",
      "第一次打開會有範例資料；正式使用前可直接覆蓋今天的紀錄。"
    ]
  },
  {
    title: "每天 3 分鐘流程",
    items: [
      "早上：到「今日紀錄」填空腹體重、腰圍、睡眠與復健痛感。",
      "吃完或睡前：補熱量、蛋白質、碳水、脂肪、步數與備註。",
      "訓練前：先看「今日課表」的安全提醒，再決定做復健、下肢或低強度上肢。",
      "訓練後：到「訓練紀錄」填動作、組數、次數、重量、RIR/RPE 與疼痛。"
    ]
  },
  {
    title: "復健安全優先",
    items: [
      "肩痛、膝痛或頸痛超過疼痛上限時，今天降低訓練量或改復健。",
      "如果隔天疼痛變嚴重，下次同類動作減量或暫停。",
      "如果疼痛影響睡眠，不建議加重量。",
      "肩膀 irritated 時，不追求上肢增肌，只看復健、下肢與低衝擊有氧。",
      "所有復健課表以醫師與物理治療師指示為優先。"
    ]
  },
  {
    title: "每週回顧",
    items: [
      "每週固定一天看「每週回顧」，重點看週平均，不要被單日體重影響。",
      "目標增重速度是每週 0.25% 到 0.50%。",
      "如果增重太慢但睡眠與訓練都穩定，才考慮加熱量。",
      "如果腰圍和體重上升太快，先不要硬加熱量。",
      "復健期不要把熱量調整和訓練加量綁太緊；安全狀態優先。"
    ]
  },
  {
    title: "備份與裝置",
    items: [
      "資料存在目前這台手機或瀏覽器，不會自動同步到其他裝置。",
      "到「設定」點「匯出備份」可以下載 JSON 備份。",
      "換手機、清 Safari 資料或移除網站資料前，先匯出備份。",
      "iPhone 請用 Safari 打開網站，再用分享選單加入主畫面。"
    ]
  }
];

export default function GuidePage() {
  return (
    <main className="space-y-5">
      <Card className="border-l-4 border-l-moss">
        <p className="text-sm font-medium text-stone-500">使用指南</p>
        <h2 className="mt-2 text-2xl font-semibold">最順手的使用方式</h2>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          這個 App 的核心節奏是：每天快速記錄，訓練前先看復健安全，每週再看趨勢調整熱量。
        </p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {sections.map((section) => (
          <Card key={section.title}>
            <h3 className="mb-3 text-lg font-semibold">{section.title}</h3>
            <div className="space-y-2">
              {section.items.map((item) => (
                <p key={item} className="rounded-md bg-stone-50 px-3 py-2 text-sm leading-6">
                  {item}
                </p>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <h3 className="mb-3 text-lg font-semibold">建議日常順序</h3>
        <div className="grid gap-2 sm:grid-cols-4">
          <Link className="rounded-md bg-oat px-3 py-3 text-sm font-semibold" href="/daily-log">1. 今日紀錄</Link>
          <Link className="rounded-md bg-oat px-3 py-3 text-sm font-semibold" href="/workout-plan">2. 今日課表</Link>
          <Link className="rounded-md bg-oat px-3 py-3 text-sm font-semibold" href="/training-log">3. 訓練紀錄</Link>
          <Link className="rounded-md bg-oat px-3 py-3 text-sm font-semibold" href="/weekly-review">4. 每週回顧</Link>
        </div>
      </Card>
    </main>
  );
}
