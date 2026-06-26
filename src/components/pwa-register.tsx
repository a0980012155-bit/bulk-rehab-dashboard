"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    window.addEventListener("load", () => {
      navigator.serviceWorker.register(new URL("sw.js", window.location.href)).catch(() => {
        // PWA registration is best-effort; the app should still work as a website.
      });
    });
  }, []);

  return null;
}
