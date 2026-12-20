"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { RotateCcw, X } from "lucide-react";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: "neutral" | "success" | "warning" | "danger";
  onUndo?: () => void;
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextValue>({ pushToast: () => {} });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (item: Omit<ToastItem, "id">) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...item, id }].slice(-4));
      window.setTimeout(() => {
        dismiss(id);
      }, item.onUndo ? 6000 : 3800);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="false"
        className="fixed bottom-20 lg:bottom-5 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2 sm:w-96 pointer-events-none"
      >
        {toasts.map((t) => {
          const accent =
            t.tone === "success"
              ? "var(--success-solid)"
              : t.tone === "warning"
              ? "var(--warning-solid)"
              : t.tone === "danger"
              ? "var(--danger-solid)"
              : "var(--accent-solid)";
          return (
            <div
              key={t.id}
              style={{
                backgroundColor: "var(--surface-raised)",
                borderColor: "var(--border-subtle)",
                borderLeftColor: accent,
                boxShadow: "var(--shadow-float)",
              }}
              className="pointer-events-auto animate-fade-up rounded-lg border border-l-[3px] px-3.5 py-3 flex items-start justify-between gap-3"
            >
              <div className="min-w-0 space-y-0.5">
                <p style={{ color: "var(--text-primary)" }} className="text-xs font-semibold">
                  {t.title}
                </p>
                {t.description && (
                  <p style={{ color: "var(--text-secondary)" }} className="text-xs leading-snug">
                    {t.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {t.onUndo && (
                  <button
                    type="button"
                    onClick={() => {
                      t.onUndo?.();
                      dismiss(t.id);
                    }}
                    style={{
                      color: "var(--accent-text)",
                      borderColor: "var(--border-control)",
                    }}
                    className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold hover:opacity-80 focus-ring"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Undo
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  style={{ color: "var(--text-muted)" }}
                  className="rounded p-1 hover:opacity-80 focus-ring"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
