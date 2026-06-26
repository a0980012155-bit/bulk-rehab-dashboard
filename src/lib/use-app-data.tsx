"use client";

import { useCallback, useEffect, useState } from "react";
import { type AppData, loadAppData } from "./offline-db";

export function useAppData() {
  const [data, setData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const nextData = await loadAppData();
    setData(nextData);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, refresh };
}

export function LoadingCard() {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      載入本機資料中...
    </section>
  );
}
