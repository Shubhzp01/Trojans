"use client";

import React, { useState } from "react";
import { Check, Copy, Loader2 } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  disabled,
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const sizeCls =
    size === "sm"
      ? "min-h-[36px] lg:min-h-[32px] px-3 text-xs gap-1.5"
      : size === "lg"
      ? "min-h-[44px] px-5 text-sm gap-2"
      : "min-h-[44px] lg:min-h-[38px] px-3.5 text-[13px] gap-2";

  const styleMap: Record<ButtonVariant, React.CSSProperties> = {
    primary: {
      backgroundColor: "var(--accent-solid)",
      color: "var(--accent-fg)",
      borderColor: "transparent",
    },
    secondary: {
      backgroundColor: "var(--surface-base)",
      color: "var(--text-primary)",
      borderColor: "var(--border-control)",
    },
    ghost: {
      backgroundColor: "transparent",
      color: "var(--text-secondary)",
      borderColor: "transparent",
    },
    danger: {
      backgroundColor: "var(--danger-solid)",
      color: "#ffffff",
      borderColor: "transparent",
    },
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      style={styleMap[variant]}
      className={`inline-flex items-center justify-center rounded-md border font-medium whitespace-nowrap transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed focus-ring cursor-pointer ${sizeCls} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}

export type BadgeTone =
  | "critical"
  | "high"
  | "medium"
  | "low"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral";

export function Badge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}) {
  const toneStyles: Record<BadgeTone, React.CSSProperties> = {
    critical: {
      backgroundColor: "var(--danger-bg)",
      color: "var(--danger-fg)",
      borderColor: "var(--danger-border)",
    },
    danger: {
      backgroundColor: "var(--danger-bg)",
      color: "var(--danger-fg)",
      borderColor: "var(--danger-border)",
    },
    high: {
      backgroundColor: "var(--warning-bg)",
      color: "var(--warning-fg)",
      borderColor: "var(--warning-border)",
    },
    medium: {
      backgroundColor: "var(--warning-bg)",
      color: "var(--warning-fg)",
      borderColor: "var(--warning-border)",
    },
    warning: {
      backgroundColor: "var(--warning-bg)",
      color: "var(--warning-fg)",
      borderColor: "var(--warning-border)",
    },
    low: {
      backgroundColor: "var(--info-bg)",
      color: "var(--info-fg)",
      borderColor: "var(--info-border)",
    },
    info: {
      backgroundColor: "var(--info-bg)",
      color: "var(--info-fg)",
      borderColor: "var(--info-border)",
    },
    success: {
      backgroundColor: "var(--success-bg)",
      color: "var(--success-fg)",
      borderColor: "var(--success-border)",
    },
    neutral: {
      backgroundColor: "var(--surface-subtle)",
      color: "var(--text-secondary)",
      borderColor: "var(--border-subtle)",
    },
  };

  return (
    <span
      style={toneStyles[tone]}
      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] font-medium leading-tight whitespace-nowrap ${className}`}
    >
      {children}
    </span>
  );
}

export function Panel({
  children,
  className = "",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        backgroundColor: "var(--surface-base)",
        borderColor: "var(--border-subtle)",
        ...style,
      }}
      className={`rounded-lg border ${className}`}
    >
      {children}
    </div>
  );
}

export function Field({
  id,
  label,
  hint,
  error,
  required,
  charCount,
  maxLength,
  action,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
  charCount?: number;
  maxLength?: number;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          style={{ color: "var(--text-secondary)" }}
          className="text-xs font-medium"
        >
          {label}
          {required && (
            <span style={{ color: "var(--danger-fg)" }} className="ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
        <div className="flex items-center gap-2">
          {action}
          {typeof charCount === "number" && typeof maxLength === "number" && (
            <span
              style={{ color: "var(--text-muted)" }}
              className="font-mono text-[11px] tabular-nums"
            >
              {charCount}/{maxLength}
            </span>
          )}
        </div>
      </div>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          style={{ color: "var(--danger-fg)" }}
          className="text-xs font-medium"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} style={{ color: "var(--text-muted)" }} className="text-[11px]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }
>(function Input({ className = "", hasError, style, ...rest }, ref) {
  return (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      style={{
        backgroundColor: "var(--surface-canvas)",
        color: "var(--text-primary)",
        borderColor: hasError ? "var(--danger-fg)" : "var(--border-control)",
        ...style,
      }}
      className={`w-full min-h-[44px] lg:min-h-[38px] rounded-md border px-3 py-2 text-[13px] placeholder:opacity-75 focus-ring transition-colors ${className}`}
      {...rest}
    />
  );
});

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }
>(function Textarea({ className = "", hasError, style, ...rest }, ref) {
  return (
    <textarea
      ref={ref}
      aria-invalid={hasError || undefined}
      style={{
        backgroundColor: "var(--surface-canvas)",
        color: "var(--text-primary)",
        borderColor: hasError ? "var(--danger-fg)" : "var(--border-control)",
        ...style,
      }}
      className={`w-full rounded-md border p-3 text-[13px] leading-relaxed placeholder:opacity-75 focus-ring transition-colors ${className}`}
      {...rest}
    />
  );
});

export function Select({
  className = "",
  style,
  children,
  ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      style={{
        backgroundColor: "var(--surface-canvas)",
        color: "var(--text-primary)",
        borderColor: "var(--border-control)",
        ...style,
      }}
      className={`min-h-[44px] lg:min-h-[36px] rounded-md border px-2.5 py-1.5 text-xs font-medium focus-ring ${className}`}
      {...rest}
    >
      {children}
    </select>
  );
}

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  className = "",
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={handleCopy}
      aria-label={copied ? copiedLabel : label}
      className={className}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" style={{ color: "var(--success-fg)" }} aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {copied ? copiedLabel : label}
    </Button>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-12 space-y-3">
      <div
        style={{
          backgroundColor: "var(--surface-subtle)",
          color: "var(--text-muted)",
          borderColor: "var(--border-subtle)",
        }}
        className="flex h-11 w-11 items-center justify-center rounded-lg border"
      >
        {icon}
      </div>
      <div className="space-y-1 max-w-sm">
        <p style={{ color: "var(--text-primary)" }} className="text-sm font-semibold">
          {title}
        </p>
        <p style={{ color: "var(--text-muted)" }} className="text-xs leading-relaxed">
          {description}
        </p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

export function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded-md ${className}`} aria-hidden="true" />;
}

export function AnalysisSkeleton() {
  return (
    <Panel className="p-5 space-y-5" aria-label="Loading analysis results">
      <div className="flex items-center justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="space-y-2 flex-1">
          <SkeletonBlock className="h-3 w-28" />
          <SkeletonBlock className="h-7 w-44" />
        </div>
        <SkeletonBlock className="h-8 w-28" />
      </div>
      <SkeletonBlock className="h-10 w-full" />
      <div className="space-y-2">
        <SkeletonBlock className="h-14 w-full" />
        <SkeletonBlock className="h-14 w-full" />
        <SkeletonBlock className="h-14 w-full" />
      </div>
    </Panel>
  );
}
