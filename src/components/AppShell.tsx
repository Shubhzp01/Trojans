"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  History,
  Link2,
  Moon,
  Radio,
  Search,
  Shield,
  Sun,
  UserSearch,
} from "lucide-react";
import { useUiFlag } from "./UiContext";
import { CommandPalette } from "./ui/CommandPalette";
import { AppShell as ClassicAppShell } from "./classic/ClassicAppShell";
import { ClassicTogglePill } from "./classic/ClassicTogglePill";

const NAV_ITEMS = [
  { href: "/", label: "Threat Triage", shortLabel: "Triage", icon: Activity },
  { href: "/verify-broadcast", label: "Broadcast Verifier", shortLabel: "Broadcast", icon: Radio },
  { href: "/analyze-url", label: "URL Forensics", shortLabel: "URL Lab", icon: Link2 },
  { href: "/breach-monitor", label: "Exposure & Clones", shortLabel: "Exposure", icon: UserSearch },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { uiMode, theme, toggleTheme, setUiMode } = useUiFlag();
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  if (uiMode === "classic") {
    return (
      <>
        <ClassicAppShell>{children}</ClassicAppShell>
        <ClassicTogglePill />
      </>
    );
  }

  const currentNav = NAV_ITEMS.find((n) => n.href === pathname) ?? NAV_ITEMS[0];

  return (
    <div
      style={{ backgroundColor: "var(--surface-canvas)", color: "var(--text-primary)" }}
      className="min-h-screen flex flex-col lg:flex-row"
    >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Primary sidebar navigation"
        style={{
          backgroundColor: "var(--surface-base)",
          borderColor: "var(--border-subtle)",
        }}
        className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 border-r"
      >
        <div
          style={{ borderColor: "var(--border-subtle)" }}
          className="flex h-14 items-center gap-2.5 px-4 border-b"
        >
          <div
            style={{
              backgroundColor: "var(--accent-tint)",
              borderColor: "var(--info-border)",
              color: "var(--accent-text)",
            }}
            className="flex h-7 w-7 items-center justify-center rounded-md border shrink-0"
          >
            <Shield className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="leading-tight min-w-0">
            <div className="text-sm font-semibold tracking-tight truncate">Sentinel</div>
            <div style={{ color: "var(--text-muted)" }} className="text-[11px] truncate">
              Forensic Ledger
            </div>
          </div>
        </div>

        <div className="p-3">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Open quick jump command palette"
            style={{
              backgroundColor: "var(--surface-canvas)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-muted)",
            }}
            className="w-full min-h-[36px] flex items-center justify-between gap-2 rounded-md border px-2.5 text-xs hover:opacity-90 focus-ring transition-opacity cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              Quick jump
            </span>
            <kbd
              style={{
                backgroundColor: "var(--surface-subtle)",
                color: "var(--text-secondary)",
              }}
              className="rounded px-1.5 py-0.5 font-mono text-[11px]"
            >
              Ctrl+K
            </kbd>
          </button>
        </div>

        <nav aria-label="Workbenches" className="flex-1 px-3 py-1 space-y-0.5">
          <div
            style={{ color: "var(--text-muted)" }}
            className="px-2.5 pb-1.5 pt-2 text-[11px] font-medium uppercase tracking-wider"
          >
            Workbenches
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                style={
                  active
                    ? {
                        backgroundColor: "var(--surface-subtle)",
                        color: "var(--text-primary)",
                        borderColor: "var(--border-subtle)",
                      }
                    : {
                        color: "var(--text-secondary)",
                        borderColor: "transparent",
                      }
                }
                className="flex min-h-[38px] items-center gap-2.5 rounded-md border px-2.5 text-[13px] font-medium hover:opacity-90 focus-ring transition-colors"
              >
                <Icon
                  className="h-4 w-4 shrink-0"
                  style={{ color: active ? "var(--accent-text)" : "var(--text-muted)" }}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div
          style={{ borderColor: "var(--border-subtle)" }}
          className="border-t p-3 space-y-1.5 text-xs"
        >
          <button
            type="button"
            onClick={toggleTheme}
            data-testid="theme-toggle"
            style={{ color: "var(--text-secondary)" }}
            className="w-full min-h-[36px] flex items-center justify-between rounded-md px-2.5 hover:bg-black/5 dark:hover:bg-white/5 focus-ring transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Appearance
            </span>
            <span
              style={{ color: "var(--text-muted)" }}
              className="font-mono text-[11px] capitalize"
            >
              {theme}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setUiMode("classic")}
            data-testid="switch-to-classic"
            style={{ color: "var(--text-secondary)" }}
            className="w-full min-h-[36px] flex items-center justify-between rounded-md px-2.5 hover:bg-black/5 dark:hover:bg-white/5 focus-ring transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              UI Version
            </span>
            <span style={{ color: "var(--text-muted)" }} className="font-mono text-[11px]">
              v2 · Rollback
            </span>
          </button>

          <div
            style={{
              borderColor: "var(--border-subtle)",
              color: "var(--text-muted)",
            }}
            className="pt-2 mt-1 border-t px-2.5 flex items-center justify-between text-[11px]"
          >
            <span>Engine</span>
            <span
              style={{ color: "var(--success-fg)" }}
              className="inline-flex items-center gap-1.5 font-medium"
            >
              <span
                style={{ backgroundColor: "var(--success-solid)" }}
                className="h-1.5 w-1.5 rounded-full"
                aria-hidden="true"
              />
              Deterministic
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Compact Top Bar */}
      <header
        style={{
          backgroundColor: "var(--surface-base)",
          borderColor: "var(--border-subtle)",
        }}
        className="lg:hidden sticky top-0 z-30 border-b"
      >
        <div className="flex h-14 items-center justify-between px-4 gap-2">
          <Link href="/" className="flex items-center gap-2 min-h-[44px] focus-ring rounded-md">
            <Shield
              className="h-4 w-4 shrink-0"
              style={{ color: "var(--accent-text)" }}
              aria-hidden="true"
            />
            <span className="text-sm font-semibold tracking-tight">Sentinel</span>
            <span
              style={{ color: "var(--text-muted)" }}
              className="text-xs hidden sm:inline"
            >
              / {currentNav.label}
            </span>
          </Link>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open quick jump command palette"
              style={{ color: "var(--text-secondary)" }}
              className="flex h-11 w-11 items-center justify-center rounded-md focus-ring"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              style={{ color: "var(--text-secondary)" }}
              className="flex h-11 w-11 items-center justify-center rounded-md focus-ring"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setUiMode("classic")}
              aria-label="Switch to Classic UI"
              style={{
                color: "var(--text-secondary)",
                borderColor: "var(--border-subtle)",
              }}
              className="min-h-[36px] rounded-md border px-2 font-mono text-[11px] focus-ring"
            >
              v2
            </button>
          </div>
        </div>
      </header>

      {/* Main Column */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        {/* Desktop Context Top Bar */}
        <div
          style={{
            backgroundColor: "var(--surface-canvas)",
            borderColor: "var(--border-subtle)",
          }}
          className="hidden lg:flex h-14 items-center justify-between px-8 border-b sticky top-0 z-20"
        >
          <div className="flex items-center gap-2 text-xs min-w-0">
            <span style={{ color: "var(--text-muted)" }}>Sentinel</span>
            <span style={{ color: "var(--text-muted)" }} aria-hidden="true">
              /
            </span>
            <span style={{ color: "var(--text-primary)" }} className="font-medium truncate">
              {currentNav.label}
            </span>
          </div>

          <div
            style={{ color: "var(--text-muted)" }}
            className="flex items-center gap-3 text-xs shrink-0"
          >
            <span className="font-mono text-[11px]">Safe Link Defanging: ON</span>
            <span aria-hidden="true">&middot;</span>
            <span className="text-[11px]">Simulated telemetry</span>
          </div>
        </div>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-10 focus:outline-none"
        >
          {children}
        </main>
      </div>

      {/* Mobile / Tablet Fixed Bottom Tab Bar (zero horizontal overflow, >=56px targets) */}
      <nav
        aria-label="Mobile navigation"
        style={{
          backgroundColor: "var(--surface-base)",
          borderColor: "var(--border-subtle)",
        }}
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t grid grid-cols-4"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              style={{
                color: active ? "var(--accent-text)" : "var(--text-muted)",
                borderTopColor: active ? "var(--accent-solid)" : "transparent",
              }}
              className="flex flex-col items-center justify-center gap-1 min-h-[58px] border-t-2 text-[11px] font-medium focus-ring transition-colors"
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
