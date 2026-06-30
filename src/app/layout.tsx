import type { Metadata } from "next";
import { Activity, BarChart3, BookOpen, CalendarCheck, Dumbbell, HelpCircle, Settings, SquarePen } from "lucide-react";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

export const metadata: Metadata = {
  title: "增重期儀表板",
  description: "個人增重期飲食、體況與訓練追蹤",
  manifest: "/manifest.webmanifest",
  applicationName: "增重期儀表板",
  appleWebApp: {
    capable: true,
    title: "增重期儀表板",
    statusBarStyle: "default"
  },
  formatDetection: {
    telephone: false
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }]
  }
};

const navItems = [
  { href: "./index.html", label: "儀表板", icon: BarChart3 },
  { href: "./daily-log.html", label: "今日紀錄", icon: SquarePen },
  { href: "./workout-plan.html", label: "今日課表", icon: CalendarCheck },
  { href: "./training-log.html", label: "訓練紀錄", icon: Dumbbell },
  { href: "./weekly-review.html", label: "每週回顧", icon: Activity },
  { href: "./rehab-settings.html", label: "復健設定", icon: Settings },
  { href: "./exercise-library.html", label: "動作庫", icon: BookOpen },
  { href: "./guide.html", label: "使用指南", icon: HelpCircle },
  { href: "./settings.html", label: "設定", icon: Settings }
];

const bottomNavItems = [
  { href: "./index.html", label: "儀表板", icon: BarChart3 },
  { href: "./daily-log.html", label: "今日紀錄", icon: SquarePen },
  { href: "./workout-plan.html", label: "今日課表", icon: CalendarCheck },
  { href: "./training-log.html", label: "訓練紀錄", icon: Dumbbell },
  { href: "./settings.html", label: "設定", icon: Settings }
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant-TW">
      <body>
        <PwaRegister />
        <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 pb-24 pt-4 sm:px-6 sm:pb-10 lg:px-8">
          <header className="mb-5 flex flex-col gap-4 rounded-lg bg-ink p-4 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold">增重期儀表板</h1>
              <p className="text-sm text-stone-300">飲食、體況、訓練，用每天幾分鐘維持方向感。</p>
            </div>
            <nav className="hidden flex-wrap gap-1 rounded-md bg-white/10 p-1 text-xs sm:flex sm:text-sm">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    className="flex flex-col items-center gap-1 rounded-md px-2 py-2 text-stone-100 transition hover:bg-white/15 sm:flex-row sm:px-3"
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>
          </header>
          {children}
        </div>
        <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-stone-200 bg-white/95 px-2 py-2 shadow-lg backdrop-blur sm:hidden">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <a key={item.href} href={item.href} className="flex flex-col items-center gap-1 rounded-md px-1 py-1.5 text-[11px] font-medium text-stone-700">
                <Icon size={18} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>
      </body>
    </html>
  );
}
