import "../styles/globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "NFC Habit Webapp",
  description: "NFC habit tracker MVP"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <div className="min-h-screen">
          <header className="border-b border-slate-200 bg-white">
            <div className="container flex items-center justify-between py-4">
              <div>
                <p className="text-sm font-semibold">nfc-habit-webapp</p>
                <p className="text-xs text-slate-500">NFC 개인 습관 대시보드</p>
              </div>
              <nav className="flex gap-3 text-sm">
                <a className="text-slate-600 hover:text-slate-900" href="/dashboard">대시보드</a>
                <a className="text-slate-600 hover:text-slate-900" href="/goals">목표</a>
                <a className="text-slate-600 hover:text-slate-900" href="/habits">습관</a>
              </nav>
            </div>
          </header>
          <main className="container py-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
