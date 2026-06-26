"use client";

import { dateKey } from "./dates";
import { createSeedLogs, defaultExerciseLibrary, defaultRehabSetting, defaultSetting } from "./seed-data";
import type { DailyLog, ExerciseLibrary, RehabCheckIn, RehabSetting, Setting, TrainingLog } from "./types";

const DB_NAME = "bulk-rehab-dashboard";
const DB_VERSION = 1;

type StoreName =
  | "settings"
  | "rehabSettings"
  | "dailyLogs"
  | "trainingLogs"
  | "rehabCheckIns"
  | "exerciseLibrary";

export type AppData = {
  settings: Setting;
  rehabSetting: RehabSetting;
  dailyLogs: DailyLog[];
  trainingLogs: TrainingLog[];
  rehabCheckIns: RehabCheckIn[];
  exerciseLibrary: ExerciseLibrary[];
};

const toStoredDate = <T extends { date?: Date; surgeryDate?: Date }>(item: T) => ({
  ...item,
  ...(item.date ? { date: dateKey(item.date) } : {}),
  ...(item.surgeryDate ? { surgeryDate: dateKey(item.surgeryDate) } : {})
});

const fromStored = <T>(item: T): T => {
  const record = item as Record<string, unknown>;
  return {
    ...record,
    ...(typeof record.date === "string" ? { date: new Date(`${record.date}T00:00:00`) } : {}),
    ...(typeof record.surgeryDate === "string" ? { surgeryDate: new Date(`${record.surgeryDate}T00:00:00`) } : {})
  } as T;
};

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("settings")) db.createObjectStore("settings", { keyPath: "id" });
      if (!db.objectStoreNames.contains("rehabSettings")) db.createObjectStore("rehabSettings", { keyPath: "id" });
      if (!db.objectStoreNames.contains("dailyLogs")) db.createObjectStore("dailyLogs", { keyPath: "date" });
      if (!db.objectStoreNames.contains("trainingLogs")) db.createObjectStore("trainingLogs", { keyPath: "id", autoIncrement: true });
      if (!db.objectStoreNames.contains("rehabCheckIns")) db.createObjectStore("rehabCheckIns", { keyPath: "date" });
      if (!db.objectStoreNames.contains("exerciseLibrary")) db.createObjectStore("exerciseLibrary", { keyPath: "id", autoIncrement: true });
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function transaction<T>(storeName: StoreName, mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const request = run(tx.objectStore(storeName));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    tx.oncomplete = () => db.close();
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

async function getAll<T>(storeName: StoreName) {
  const rows = await transaction<T[]>(storeName, "readonly", (store) => store.getAll());
  return rows.map((row) => fromStored<T>(row));
}

async function getOne<T>(storeName: StoreName, key: IDBValidKey) {
  const row = await transaction<T | undefined>(storeName, "readonly", (store) => store.get(key));
  return row ? fromStored<T>(row) : undefined;
}

async function putOne<T extends Record<string, unknown>>(storeName: StoreName, value: T) {
  await transaction<IDBValidKey>(storeName, "readwrite", (store) => store.put(toStoredDate(value)));
}

async function addOne<T extends Record<string, unknown>>(storeName: StoreName, value: T) {
  await transaction<IDBValidKey>(storeName, "readwrite", (store) => store.add(toStoredDate(value)));
}

async function seedIfNeeded() {
  const existing = await getOne<Setting>("settings", 1);
  if (existing) return;

  await putOne("settings", defaultSetting as unknown as Record<string, unknown>);
  await putOne("rehabSettings", defaultRehabSetting as unknown as Record<string, unknown>);

  const { dailyLogs, trainingLogs, rehabCheckIns } = createSeedLogs();
  for (const log of dailyLogs) await putOne("dailyLogs", log as unknown as Record<string, unknown>);
  for (const log of trainingLogs) await addOne("trainingLogs", log as unknown as Record<string, unknown>);
  for (const checkIn of rehabCheckIns) await putOne("rehabCheckIns", checkIn as unknown as Record<string, unknown>);
  for (const exercise of defaultExerciseLibrary) await addOne("exerciseLibrary", exercise as unknown as Record<string, unknown>);
}

export async function loadAppData(): Promise<AppData> {
  await seedIfNeeded();
  const [settings, rehabSetting, dailyLogs, trainingLogs, rehabCheckIns, exerciseLibrary] = await Promise.all([
    getOne<Setting>("settings", 1),
    getOne<RehabSetting>("rehabSettings", 1),
    getAll<DailyLog>("dailyLogs"),
    getAll<TrainingLog>("trainingLogs"),
    getAll<RehabCheckIn>("rehabCheckIns"),
    getAll<ExerciseLibrary>("exerciseLibrary")
  ]);

  return {
    settings: settings ?? defaultSetting,
    rehabSetting: rehabSetting ?? defaultRehabSetting,
    dailyLogs: dailyLogs.sort((a, b) => a.date.getTime() - b.date.getTime()),
    trainingLogs: trainingLogs.sort((a, b) => b.date.getTime() - a.date.getTime()),
    rehabCheckIns: rehabCheckIns.sort((a, b) => b.date.getTime() - a.date.getTime()),
    exerciseLibrary
  };
}

export async function saveDailyLogOffline(log: DailyLog) {
  await putOne("dailyLogs", log as unknown as Record<string, unknown>);
}

export async function saveTrainingLogOffline(log: TrainingLog) {
  await addOne("trainingLogs", log as unknown as Record<string, unknown>);
}

export async function saveRehabCheckInOffline(checkIn: RehabCheckIn) {
  await putOne("rehabCheckIns", checkIn as unknown as Record<string, unknown>);
}

export async function saveSettingsOffline(settings: Setting) {
  await putOne("settings", { ...settings, id: 1 } as unknown as Record<string, unknown>);
}

export async function saveRehabSettingsOffline(settings: RehabSetting) {
  await putOne("rehabSettings", { ...settings, id: 1 } as unknown as Record<string, unknown>);
}

export async function exportAppData() {
  const data = await loadAppData();
  return JSON.stringify(data, null, 2);
}
