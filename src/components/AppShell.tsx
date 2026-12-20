"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Link2,
  Radio,
  Shield,
  UserSearch,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Threat Triage", icon: Activity },
  { href: "/verify-broadcast", label: "Broadcast Verifier", icon: Radio },
  { href: "/analyze-url", label: "URL Forensics", icon: Link2 },
  { href: "/breach-monitor", label: "Exposure & Clones", icon: UserSearch },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#090c10] text-[#e6edf3]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#1f2633] bg-[#0c1017]">
        <div className="flex h-14 items-center gap-2.5 px-4 border-b border-[#1f2633]">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-sky-500/15 border border-sky-500/30 text-sky-400">
            <Shield className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight text-white">Sentinel</div>
            <div className="text-[11px] text-slate-400">Defence Console</div>
          </div>
        </div>

        <div className="flex-1 px-3 py-4 space-y-1">
          <div className="px-2 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Workbenches
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-[#161e2b] text-white border border-[#283347]"
                    : "text-slate-400 hover:text-slate-200 hover:bg-[#121822] border border-transparent"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-sky-400" : "text-slate-500"}`} />
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="border-t border-[#1f2633] p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>Engine</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Operational
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Link Safety</span>
            <span className="font-mono text-[11px] text-slate-300">Defang On</span>
          </div>
        </div>
      </aside>

      {/* Mobile Top Nav */}
      <header className="lg:hidden sticky top-0 z-30 border-b border-[#1f2633] bg-[#0c1017]/95 backdrop-blur">
        <div className="flex h-13 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-sky-400" />
            <span className="text-sm font-semibold text-white">Sentinel</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Operational
          </span>
        </div>
        <nav className="flex items-center gap-1 overflow-x-auto px-3 pb-2.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium ${
                  active
                    ? "bg-[#161e2b] text-white border border-[#283347]"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
