# 增重期儀表板 PWA

個人使用的增重期飲食、體況、訓練與復健安全追蹤工具。現在是純前端離線 PWA：不需要後端、不需要 SQLite、不需要 VPS，資料存在瀏覽器 IndexedDB。

## 成本

- App 本身：0 元
- 後端/API：不需要
- 資料庫：IndexedDB，本機瀏覽器內建，0 元
- App Store：不需要，用「加入主畫面」
- 靜態網站代管：可用 GitHub Pages / Cloudflare Pages 免費額度
- 網域：選配，不需要也可以用免費網址

## 安裝與開發

```bash
npm install
npm run dev
```

開發時打開 `http://localhost:3000`。

## 建置靜態 PWA

```bash
npm run build
```

輸出會在 `out/`。這個資料夾可直接部署到 GitHub Pages 或 Cloudflare Pages。

## 桌機雙擊開

建置後可嘗試直接雙擊：

```text
out/index.html
```

注意：桌機雙擊是 `file://`，瀏覽器不會啟用 Service Worker，但核心頁面與 IndexedDB 仍可用。iPhone PWA 與完整離線快取請用 HTTPS 網址。

## iPhone 加到主畫面

1. 把 `out/` 部署到 HTTPS，例如 GitHub Pages。
2. 用 iPhone Safari 打開網址。
3. 點分享按鈕。
4. 選「加入主畫面」。
5. 之後可像 App 一樣開啟。

## 使用節奏

1. 先到「設定」與「復健設定」填基本資料。
2. 每天早上到「今日紀錄」填體重、腰圍、睡眠、復健痛感。
3. 訓練前看「今日課表」安全提醒。
4. 訓練後填「訓練紀錄」。
5. 每週看「每週回顧」，用週平均判斷熱量是否要調整。
6. 更完整的操作流程在網站內的「使用指南」頁。

## 離線資料

- 每日紀錄、訓練紀錄、復健檢查、設定都存在瀏覽器 IndexedDB。
- 第一次開啟會自動建立範例資料。
- 不同裝置資料不會自動同步。
- 設定頁有「匯出備份」按鈕，可匯出 JSON。

## 核心邏輯檔案

- `src/lib/offline-db.ts`：IndexedDB 資料讀寫與首次 seed。
- `src/lib/seed-data.ts`：預設設定、動作庫、範例紀錄。
- `src/lib/metrics.ts`：Dashboard 與 Weekly Review 統計。
- `src/lib/recommendation.ts`：熱量調整建議規則。
- `src/lib/rehab.ts`：復健階段、今日課表、安全提醒與動作過濾規則。
- `src/lib/nutrition.ts`：蛋白質、脂肪、碳水目標計算。

## 修改熱量調整規則

請修改 `src/lib/recommendation.ts` 的 `getCalorieAdjustmentRecommendation`。

## 修改復健安全規則

請修改 `src/lib/rehab.ts`：

- `calculateRehabWeek`：由手術日期計算目前術後週數。
- `getRehabPhase`：判斷 `week_8_12`、`week_12_16`、`week_16_plus`、`month_4_5_plus`。
- `getSafetyReminders`：根據疼痛、睡眠、隔天疼痛與關節狀態產生提醒。
- `filterExercisesForSafety`：肩、膝、頸狀態為 irritated 時過濾不適合動作。
- `buildTodayWorkoutPlan`：組合今日課表。

這個網站不是醫療診斷工具；所有復健課表以醫師與物理治療師指示為優先。
