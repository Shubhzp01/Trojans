"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FilterX,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
} from "lucide-react";
import { INITIAL_THREAT_EVENTS } from "@/lib/fixtures";
import type { IncidentStatus, ThreatCategory, ThreatEvent } from "@/lib/types";
import { Badge, Button, EmptyState, Input, Panel, Select } from "@/components/ui/Primitives";
import { severityToTone } from "@/components/ui/Ledger";
import { useToast } from "@/components/ui/ToastProvider";

const STORAGE_KEY = "sentinel_triage_events_v2";

const SIMULATED_STREAM_POOL: Omit<ThreatEvent, "id" | "timestamp">[] = [
  {
    title: "Synthetic voice dispatch targeting power grid operators",
    category: "DEEPFAKE_BROADCAST",
    severity: "CRITICAL",
    sector: "Energy & Grid",
    sourceIpOrNode: "voip-sip-88.doom-relay.top",
    target: "Substation Ops Desk",
    confidence: 95,
    status: "ACTIVE",
    summary:
      "Cloned supervisor voiceprint requesting emergency breaker shutdown; flagged by cadence and unverified SIP trunk.",
  },
  {
    title: "Credential-harvesting clone of citizen relief portal",
    category: "PHISHING_CAMPAIGN",
    severity: "HIGH",
    sector: "Civilian Finance",
    sourceIpOrNode: "194.26.135.88",
    target: "Public Relief Beneficiaries",
    confidence: 91,
    status: "ACTIVE",
    summary:
      "Disposable .xyz domain serving pixel-exact relief login form behind edge proxy.",
  },
  {
    title: "Lookalike handle @NDMA_Emergency_Bot distributing APK",
    category: "IMPERSONATION",
    severity: "HIGH",
    sector: "Public Trust & Social",
    sourceIpOrNode: "tg-bot-cluster-04",
    target: "NDMA Official Comms",
    confidence: 93,
    status: "INVESTIGATING",
    summary:
      "Automated Telegram bot impersonating disaster authority and pushing trojanized package.",
  },
];

const TELEMETRY_SERIES = [18, 24, 19, 31, 42, 36, 48, 44, 57, 52, 64, 59];

function handoffForEvent(ev: ThreatEvent): { href: string; label: string } {
  switch (ev.category) {
    case "DEEPFAKE_BROADCAST":
      return { href: "/verify-broadcast", label: "Open in Broadcast Verifier" };
    case "PHISHING_CAMPAIGN":
      return {
        href: `/analyze-url?url=${encodeURIComponent(
          ev.sourceIpOrNode.includes(".") ? `https://${ev.sourceIpOrNode}` : ""
        )}`,
        label: "Inspect in URL Forensics",
      };
    case "CREDENTIAL_BREACH":
    case "IMPERSONATION": {
      const handleMatch = ev.title.match(/@[A-Za-z0-9_]+/);
      const query = handleMatch ? handleMatch[0] : "elena.vance@civildef.gov";
      return {
        href: `/breach-monitor?q=${encodeURIComponent(query)}`,
        label: "Scan in Exposure & Clones",
      };
    }
    default:
      return { href: "/analyze-url", label: "Open URL Forensics" };
  }
}

export function ThreatTriageV2() {
  const { pushToast } = useToast();
  const [events, setEvents] = useState<ThreatEvent[]>(INITIAL_THREAT_EVENTS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_THREAT_EVENTS[0].id);
  const [categoryFilter, setCategoryFilter] = useState<ThreatCategory | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [liveStreaming, setLiveStreaming] = useState(false); // Paused by default so queue stays calm for triage

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setEvents(parsed);
          setSelectedId(parsed[0].id);
        }
      }
    } catch {
      // ignore invalid storage
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch {
      // ignore storage quota errors
    }
  }, [events]);

  useEffect(() => {
    if (!liveStreaming) return;
    let tick = 0;
    const interval = setInterval(() => {
      const template = SIMULATED_STREAM_POOL[tick % SIMULATED_STREAM_POOL.length];
      tick += 1;
      const newEvent: ThreatEvent = {
        ...template,
        id: `INC-${9042 + Math.floor(Date.now() % 890) + tick}`,
        timestamp: new Date().toISOString(),
      };
      // Preserve all triaged (QUARANTINED / RESOLVED) incidents instead of evicting them
      setEvents((prev) => {
        const pinned = prev.filter((e) => e.status === "QUARANTINED" || e.status === "RESOLVED");
        const active = prev.filter((e) => e.status !== "QUARANTINED" && e.status !== "RESOLVED");
        return [newEvent, ...active.slice(0, 11), ...pinned].slice(0, 20);
      });
    }, 9000);
    return () => clearInterval(interval);
  }, [liveStreaming]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((e) => {
      if (categoryFilter !== "ALL" && e.category !== categoryFilter) return false;
      if (statusFilter !== "ALL" && e.status !== statusFilter) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.target.toLowerCase().includes(q) ||
        e.sector.toLowerCase().includes(q) ||
        e.sourceIpOrNode.toLowerCase().includes(q)
      );
    });
  }, [events, categoryFilter, statusFilter, searchQuery]);

  const selectedEvent = filteredEvents.find((e) => e.id === selectedId) ?? filteredEvents[0] ?? null;

  const stats = useMemo(() => {
    const active = events.filter((e) => e.status === "ACTIVE").length;
    const quarantined = events.filter((e) => e.status === "QUARANTINED").length;
    const resolved = events.filter((e) => e.status === "RESOLVED").length;
    const critical = events.filter((e) => e.severity === "CRITICAL" && e.status !== "RESOLVED").length;
    return { total: events.length, active, quarantined, resolved, critical };
  }, [events]);

  function updateIncidentStatus(id: string, nextStatus: IncidentStatus) {
    const target = events.find((e) => e.id === id);
    if (!target || target.status === nextStatus) return;
    const previousStatus = target.status;

    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, status: nextStatus } : e)));
    pushToast({
      title: `${id} marked ${nextStatus.toLowerCase()}`,
      description: target.title,
      tone: nextStatus === "RESOLVED" ? "success" : "warning",
      onUndo: () => {
        setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, status: previousStatus } : e)));
      },
    });
  }

  function clearFilters() {
    setSearchQuery("");
    setCategoryFilter("ALL");
    setStatusFilter("ALL");
  }

  function resetDemoQueue() {
    setEvents(INITIAL_THREAT_EVENTS);
    setSelectedId(INITIAL_THREAT_EVENTS[0].id);
    clearFilters();
    pushToast({ title: "Queue reset to default fixture dataset", tone: "neutral" });
  }

  const hasFilters = Boolean(searchQuery.trim() || categoryFilter !== "ALL" || statusFilter !== "ALL");
  const handoff = selectedEvent ? handoffForEvent(selectedEvent) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div
        style={{ borderColor: "var(--border-subtle)" }}
        className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b pb-5"
      >
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">Threat Triage</h1>
          <p style={{ color: "var(--text-secondary)" }} className="text-[13px] max-w-2xl">
            Prioritize incoming incidents, quarantine active vectors, and hand off artifacts
            directly into specialized verification workbenches.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="secondary" size="sm" onClick={resetDemoQueue}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset queue
          </Button>
          <Button
            variant={liveStreaming ? "primary" : "secondary"}
            size="sm"
            aria-pressed={liveStreaming}
            onClick={() => setLiveStreaming((v) => !v)}
          >
            {liveStreaming ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {liveStreaming ? "Live stream on" : "Resume live stream"}
          </Button>
        </div>
      </div>

      {/* Metrics Ledger */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: "Active", value: stats.active, color: "var(--danger-fg)" },
          { label: "Open critical", value: stats.critical, color: "var(--warning-fg)" },
          { label: "Quarantined", value: stats.quarantined, color: "var(--accent-text)" },
          { label: "Mitigated", value: stats.resolved, color: "var(--success-fg)" },
        ].map((metric) => (
          <Panel key={metric.label} className="p-4">
            <div style={{ color: "var(--text-muted)" }} className="text-xs font-medium">
              {metric.label}
            </div>
            <div
              style={{ color: metric.color }}
              className="mt-1 font-mono text-2xl font-semibold tabular-nums"
            >
              {metric.value}
            </div>
          </Panel>
        ))}

        <Panel className="col-span-2 lg:col-span-1 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs gap-2">
            <span style={{ color: "var(--text-muted)" }} className="font-medium truncate">
              24h activity (sim)
            </span>
            <span style={{ color: "var(--accent-text)" }} className="font-mono text-[11px]">
              +18%
            </span>
          </div>
          <div className="mt-2.5 flex items-end gap-1 h-7" aria-hidden="true">
            {TELEMETRY_SERIES.map((val, i) => (
              <div
                key={i}
                style={{
                  height: `${Math.round((val / 68) * 100)}%`,
                  backgroundColor: "var(--accent-solid)",
                  opacity: 0.35 + (i / TELEMETRY_SERIES.length) * 0.55,
                }}
                className="flex-1 rounded-[2px]"
              />
            ))}
          </div>
        </Panel>
      </div>

      {/* Split Queue + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Panel className="lg:col-span-7 overflow-hidden">
          {/* Toolbar */}
          <div
            style={{ borderColor: "var(--border-subtle)" }}
            className="p-3 border-b flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1 min-w-0">
              <Search
                className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--text-muted)" }}
                aria-hidden="true"
              />
              <Input
                id="triage-search"
                type="search"
                aria-label="Filter incidents by ID, title, sector, or host"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, title, host..."
                className="pl-9"
              />
            </div>

            <div className="flex items-center gap-2">
              <Select
                id="triage-vector"
                aria-label="Filter by threat vector"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as ThreatCategory | "ALL")}
                className="flex-1 sm:flex-none"
              >
                <option value="ALL">All vectors</option>
                <option value="DEEPFAKE_BROADCAST">Broadcasts</option>
                <option value="PHISHING_CAMPAIGN">Phishing</option>
                <option value="CREDENTIAL_BREACH">Breaches</option>
                <option value="IMPERSONATION">Impersonation</option>
                <option value="INTRUSION_ATTEMPT">Intrusions</option>
              </Select>

              <Select
                id="triage-status"
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as IncidentStatus | "ALL")}
                className="flex-1 sm:flex-none"
              >
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INVESTIGATING">Investigating</option>
                <option value="QUARANTINED">Quarantined</option>
                <option value="RESOLVED">Resolved</option>
              </Select>
            </div>
          </div>

          {/* List */}
          {filteredEvents.length === 0 ? (
            <EmptyState
              icon={<FilterX className="h-5 w-5" aria-hidden="true" />}
              title="No matching incidents"
              description="Your current search or filter combination returned zero items in the triage queue."
              action={
                hasFilters ? (
                  <Button variant="secondary" size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : null
              }
            />
          ) : (
            <ul
              role="listbox"
              aria-label="Incident queue"
              style={{ borderColor: "var(--border-subtle)" }}
              className="divide-y"
            >
              {filteredEvents.map((ev) => {
                const isSelected = selectedEvent?.id === ev.id;
                const statusColor =
                  ev.status === "ACTIVE"
                    ? "var(--danger-fg)"
                    : ev.status === "QUARANTINED"
                    ? "var(--warning-fg)"
                    : ev.status === "RESOLVED"
                    ? "var(--success-fg)"
                    : "var(--accent-text)";
                return (
                  <li
                    key={ev.id}
                    style={{ borderColor: "var(--border-subtle)" }}
                    className="relative"
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => setSelectedId(ev.id)}
                      style={{
                        backgroundColor: isSelected ? "var(--surface-subtle)" : "transparent",
                        borderLeftColor: isSelected ? "var(--accent-solid)" : "transparent",
                        color: "var(--text-primary)",
                      }}
                      className="w-full text-left px-4 py-3.5 border-l-[3px] flex items-start justify-between gap-3 hover:opacity-95 focus-ring cursor-pointer"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            style={{ color: "var(--text-muted)" }}
                            className="font-mono text-[11px] tabular-nums"
                          >
                            {ev.id}
                          </span>
                          <Badge tone={severityToTone(ev.severity)}>{ev.severity}</Badge>
                          <span style={{ color: "var(--text-muted)" }} className="text-[11px]">
                            {ev.sector}
                          </span>
                        </div>
                        <div className="text-[13.5px] font-medium leading-snug">
                          {ev.title}
                        </div>
                        <div
                          style={{ color: "var(--text-muted)" }}
                          className="text-[11px] font-mono [overflow-wrap:anywhere]"
                        >
                          {ev.sourceIpOrNode} &rarr; {ev.target}
                        </div>
                      </div>

                      <div className="shrink-0 text-right space-y-1 pt-0.5">
                        <div
                          style={{ color: statusColor }}
                          className="font-mono text-[11px] font-semibold"
                        >
                          {ev.status}
                        </div>
                        <div
                          style={{ color: "var(--text-secondary)" }}
                          className="font-mono text-[11px] tabular-nums"
                        >
                          {ev.confidence}%
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div
            style={{
              borderColor: "var(--border-subtle)",
              color: "var(--text-muted)",
              backgroundColor: "var(--surface-subtle)",
            }}
            className="border-t px-4 py-2 text-[11px] flex items-center justify-between gap-2"
          >
            <span>
              Showing {filteredEvents.length} of {events.length} incidents
            </span>
            <span>Simulated feed · Saved locally</span>
          </div>
        </Panel>

        {/* Inspector Drawer */}
        <Panel className="lg:col-span-5 lg:sticky lg:top-20 p-5 space-y-5">
          {selectedEvent ? (
            <>
              <div
                style={{ borderColor: "var(--border-subtle)" }}
                className="flex items-center justify-between gap-2 border-b pb-3.5"
              >
                <span
                  style={{ color: "var(--text-muted)" }}
                  className="font-mono text-xs tabular-nums"
                >
                  Dossier · {selectedEvent.id}
                </span>
                <Badge tone={severityToTone(selectedEvent.severity)}>
                  {selectedEvent.severity}
                </Badge>
              </div>

              <div className="space-y-2">
                <h2 className="text-base font-semibold leading-snug tracking-tight">
                  {selectedEvent.title}
                </h2>
                <p
                  style={{ color: "var(--text-secondary)" }}
                  className="text-[13px] leading-relaxed"
                >
                  {selectedEvent.summary}
                </p>
              </div>

              <dl
                style={{
                  backgroundColor: "var(--surface-canvas)",
                  borderColor: "var(--border-subtle)",
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 rounded-md border p-3.5 text-xs"
              >
                <div>
                  <dt style={{ color: "var(--text-muted)" }} className="text-[11px] font-medium">
                    Source node / IP
                  </dt>
                  <dd className="mt-0.5 font-mono [overflow-wrap:anywhere]">{selectedEvent.sourceIpOrNode}</dd>
                </div>
                <div>
                  <dt style={{ color: "var(--text-muted)" }} className="text-[11px] font-medium">
                    Target asset
                  </dt>
                  <dd className="mt-0.5 font-mono break-words">{selectedEvent.target}</dd>
                </div>
                <div>
                  <dt style={{ color: "var(--text-muted)" }} className="text-[11px] font-medium">
                    Sector
                  </dt>
                  <dd className="mt-0.5">{selectedEvent.sector}</dd>
                </div>
                <div>
                  <dt style={{ color: "var(--text-muted)" }} className="text-[11px] font-medium">
                    Current status / conf.
                  </dt>
                  <dd className="mt-0.5 font-mono tabular-nums">
                    {selectedEvent.status} · {selectedEvent.confidence}%
                  </dd>
                </div>
              </dl>

              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Button
                    variant="secondary"
                    onClick={() => updateIncidentStatus(selectedEvent.id, "QUARANTINED")}
                    disabled={selectedEvent.status === "QUARANTINED"}
                  >
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    {selectedEvent.status === "QUARANTINED" ? "Quarantined" : "Quarantine"}
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => updateIncidentStatus(selectedEvent.id, "RESOLVED")}
                    disabled={selectedEvent.status === "RESOLVED"}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {selectedEvent.status === "RESOLVED" ? "Mitigated" : "Mark mitigated"}
                  </Button>
                </div>

                {handoff && (
                  <Link
                    href={handoff.href}
                    style={{
                      borderColor: "var(--border-subtle)",
                      color: "var(--accent-text)",
                    }}
                    className="w-full min-h-[40px] flex items-center justify-between rounded-md border px-3 text-xs font-medium hover:opacity-85 focus-ring transition-opacity"
                  >
                    <span>{handoff.label}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </>
          ) : (
            <EmptyState
              icon={<Search className="h-5 w-5" aria-hidden="true" />}
              title="Select an incident"
              description="Clear filters or pick an item from the triage queue to inspect evidence and run containment actions."
            />
          )}
        </Panel>
      </div>
    </div>
  );
}
