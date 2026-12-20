"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  History,
  Link2,
  Moon,
  Radio,
  Search,
  Sun,
  UserSearch,
  X,
} from "lucide-react";
import { useUiFlag } from "@/components/UiContext";

interface CommandAction {
  id: string;
  label: string;
  group: string;
  hint?: string;
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { theme, toggleTheme, uiMode, setUiMode } = useUiFlag();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const actions: CommandAction[] = useMemo(
    () => [
      {
        id: "nav-triage",
        label: "Threat Triage Queue",
        group: "Navigate",
        hint: "/",
        icon: <Activity className="h-4 w-4" aria-hidden="true" />,
        run: () => {
          router.push("/");
          onClose();
        },
      },
      {
        id: "nav-broadcast",
        label: "Broadcast Verifier",
        group: "Navigate",
        hint: "/verify-broadcast",
        icon: <Radio className="h-4 w-4" aria-hidden="true" />,
        run: () => {
          router.push("/verify-broadcast");
          onClose();
        },
      },
      {
        id: "nav-url",
        label: "URL Forensics",
        group: "Navigate",
        hint: "/analyze-url",
        icon: <Link2 className="h-4 w-4" aria-hidden="true" />,
        run: () => {
          router.push("/analyze-url");
          onClose();
        },
      },
      {
        id: "nav-breach",
        label: "Exposure & Clones",
        group: "Navigate",
        hint: "/breach-monitor",
        icon: <UserSearch className="h-4 w-4" aria-hidden="true" />,
        run: () => {
          router.push("/breach-monitor");
          onClose();
        },
      },
      {
        id: "toggle-theme",
        label: theme === "dark" ? "Switch to Light theme" : "Switch to Dark theme",
        group: "Preferences",
        icon:
          theme === "dark" ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          ),
        run: () => {
          toggleTheme();
          onClose();
        },
      },
      {
        id: "toggle-ui",
        label: uiMode === "v2" ? "Roll back to Classic UI" : "Switch to Redesigned UI (v2)",
        group: "Preferences",
        icon: <History className="h-4 w-4" aria-hidden="true" />,
        run: () => {
          setUiMode(uiMode === "v2" ? "classic" : "v2");
          onClose();
        },
      },
    ],
    [router, onClose, theme, toggleTheme, uiMode, setUiMode]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        style={{
          backgroundColor: "var(--surface-raised)",
          borderColor: "var(--border-subtle)",
          boxShadow: "var(--shadow-float)",
        }}
        className="relative z-10 w-full max-w-lg rounded-lg border overflow-hidden animate-fade-up"
      >
        <div
          style={{ borderColor: "var(--border-subtle)" }}
          className="flex items-center gap-2.5 px-3.5 border-b"
        >
          <Search
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--text-muted)" }}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && filtered[0]) {
                e.preventDefault();
                filtered[0].run();
              }
            }}
            placeholder="Jump to workbench or preference..."
            aria-label="Search commands"
            style={{ color: "var(--text-primary)" }}
            className="w-full py-3 bg-transparent text-sm focus:outline-none placeholder:opacity-70"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            style={{ color: "var(--text-muted)" }}
            className="rounded p-1.5 hover:opacity-80 focus-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <p
              style={{ color: "var(--text-muted)" }}
              className="px-3 py-6 text-center text-xs"
            >
              No matching commands.
            </p>
          ) : (
            filtered.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={action.run}
                style={{ color: "var(--text-primary)" }}
                className="w-full flex items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left text-[13px] hover:bg-black/10 dark:hover:bg-white/5 focus-ring transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span style={{ color: "var(--text-muted)" }}>{action.icon}</span>
                  <span className="truncate font-medium">{action.label}</span>
                </span>
                <span
                  style={{ color: "var(--text-muted)" }}
                  className="font-mono text-[11px] shrink-0"
                >
                  {action.hint ?? action.group}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
