"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Pause,
  Play,
  Search,
  ShieldAlert,
} from "lucide-react";
import { INITIAL_THREAT_EVENTS } from "@/lib/fixtures";
import { severityBadgeClass } from "@/components/SecurityWidgets";
import type { IncidentStatus, ThreatCategory, ThreatEvent } from "@/lib/types";

const SIMULATED_STREAM_POOL: Omit<ThreatEvent, "id" | "timestamp">[] = [
  {
    title: "Synthetic Voice Dispatch Targeting Power Grid Operators",
    category: "DEEPFAKE_BROADCAST",
    severity: "CRITICAL",
    sector: "Energy & Grid",
    sourceIpOrNode: "voip-sip-88.doom-relay.top",
    target: "Substation Ops Desk",
    confidence: 95,
    status: "ACTIVE",
    summary:
      "Cloned supervisor voiceprint requesting emergency breaker shutdown; flagged by cadence & unverified SIP trunk.",
  },
  {
    title: "Credential-Harvesting Clone of Citizen Relief Portal",
    category: "PHISHING_CAMPAIGN",
    severity: "HIGH",
    sector: "Civilian Finance",
    sourceIpOrNode: "194.26.135.88",
    target: "Public Relief Beneficiaries",
    confidence: 91,
    status: "ACTIVE",
    summary:
      "Disposable .xyz domain serving pixel-exact relief login form behind Cloudflare proxy.",
  },
  {
    title: "Lookalike Handle @NDMA_Emergency_Bot Spreading Malware",
    category: "IMPERSONATION",
    severity: "HIGH",
    sector: "Public Trust & Social",
    sourceIpOrNode: "tg-bot-cluster-04",
    target: "NDMA Official Comms",
    confidence: 93,
    status: "INVESTIGATING",
    summary:
      "Automated Telegram bot impersonating disaster authority and pushing trojanized APK.",
  },
];

const TELEMETRY_SERIES = [18, 24, 19, 31, 42, 36, 48, 44, 57, 52, 64, 59];

export default function CommandCenterPage() {
  const [events, setEvents] = useState<ThreatEvent[]>(INITIAL_THREAT_EVENTS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_THREAT_EVENTS[0].id);
  const [categoryFilter, setCategoryFilter] = useState<ThreatCategory | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [liveStreaming, setLiveStreaming] = useState(true);

  useEffect(() => {
    if (!liveStreaming) return;
    let tick = 0;
    const interval = setInterval(() => {
      const template = SIMULATED_STREAM_POOL[tick % SIMULATED_STREAM_POOL.length];
      tick += 1;
      const newEvent: ThreatEvent = {
        ...template,
        id: `INC-${9042 + tick}`,
        timestamp: new Date().toISOString(),
      };
      setEvents((prev) => [newEvent, ...prev].slice(0, 14));
    }, 9000);
    return () => clearInterval(interval);
  }, [liveStreaming]);

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      const matchesCat = categoryFilter === "ALL" || e.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.target.toLowerCase().includes(q) ||
        e.sourceIpOrNode.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [events, categoryFilter, searchQuery]);

  const selectedEvent =
    events.find((e) => e.id === selectedId) ?? filteredEvents[0] ?? events[0];

  const stats = useMemo(() => {
    const active = events.filter((e) => e.status === "ACTIVE").length;
    const quarantined = events.filter((e) => e.status === "QUARANTINED").length;
    const critical = events.filter((e) => e.severity === "CRITICAL").length;
    return { total: events.length, active, quarantined, critical };
  }, [events]);

  function updateIncidentStatus(id: string, status: IncidentStatus) {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#1f2633] pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white">Threat Triage</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Live counterintelligence queue across emergency broadcasts, phishing links, and
            compromised identities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/verify-broadcast"
            className="inline-flex items-center gap-1 rounded-md border border-[#283347] bg-[#121822] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#192130] transition-colors"
          >
            Verify Broadcast
            <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
          </Link>
          <Link
            href="/analyze-url"
            className="inline-flex items-center gap-1 rounded-md border border-[#283347] bg-[#121822] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#192130] transition-colors"
          >
            Inspect URL
            <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
          </Link>
          <Link
            href="/breach-monitor"
            className="inline-flex items-center gap-1 rounded-md border border-[#283347] bg-[#121822] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#192130] transition-colors"
          >
            Check Exposure
            <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
          </Link>
        </div>
      </div>

      {/* Metrics Strip + Mini Telemetry Chart */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="rounded-lg border border-[#1f2633] bg-[#0e131b] p-4">
          <div className="text-xs text-slate-400">Active Incidents</div>
          <div className="mt-1.5 text-2xl font-semibold tabular-nums text-rose-400">
            {stats.active}
          </div>
        </div>
        <div className="rounded-lg border border-[#1f2633] bg-[#0e131b] p-4">
          <div className="text-xs text-slate-400">Critical Severity</div>
          <div className="mt-1.5 text-2xl font-semibold tabular-nums text-amber-400">
            {stats.critical}
          </div>
        </div>
        <div className="rounded-lg border border-[#1f2633] bg-[#0e131b] p-4">
          <div className="text-xs text-slate-400">Quarantined</div>
          <div className="mt-1.5 text-2xl font-semibold tabular-nums text-emerald-400">
            {stats.quarantined}
          </div>
        </div>
        <div className="rounded-lg border border-[#1f2633] bg-[#0e131b] p-4">
          <div className="text-xs text-slate-400">Total Queue</div>
          <div className="mt-1.5 text-2xl font-semibold tabular-nums text-slate-100">
            {stats.total}
          </div>
        </div>
        <div className="col-span-2 lg:col-span-1 rounded-lg border border-[#1f2633] bg-[#0e131b] p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>24h Signal Volume</span>
            <span className="font-mono text-[11px] text-sky-400">+18%</span>
          </div>
          <div className="mt-2 flex items-end gap-1 h-8">
            {TELEMETRY_SERIES.map((val, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-sky-500/40 hover:bg-sky-400/70 transition-colors"
                style={{ height: `${Math.round((val / 68) * 100)}%` }}
                title={`${val} detections`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main Split Workbench: Queue Table + Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Queue */}
        <div className="lg:col-span-7 rounded-lg border border-[#1f2633] bg-[#0e131b] overflow-hidden">
          <div className="p-3.5 border-b border-[#1f2633] flex flex-wrap items-center justify-between gap-2.5">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="h-3.5 w-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by ID, target, host..."
                className="w-full rounded-md border border-[#242d3d] bg-[#090c10] pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as ThreatCategory | "ALL")}
                className="rounded-md border border-[#242d3d] bg-[#090c10] px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
              >
                <option value="ALL">All Vectors</option>
                <option value="DEEPFAKE_BROADCAST">Broadcasts</option>
                <option value="PHISHING_CAMPAIGN">Phishing</option>
                <option value="CREDENTIAL_BREACH">Breaches</option>
                <option value="IMPERSONATION">Impersonation</option>
                <option value="INTRUSION_ATTEMPT">Intrusions</option>
              </select>

              <button
                type="button"
                onClick={() => setLiveStreaming((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  liveStreaming
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-[#242d3d] bg-[#090c10] text-slate-400"
                }`}
              >
                {liveStreaming ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {liveStreaming ? "Live" : "Paused"}
              </button>
            </div>
          </div>

          <div className="divide-y divide-[#1a202c] max-h-[460px] overflow-y-auto">
            {filteredEvents.map((ev) => {
              const isSelected = selectedEvent?.id === ev.id;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedId(ev.id)}
                  className={`w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-3 ${
                    isSelected ? "bg-[#151d2b]" : "hover:bg-[#121822]"
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-slate-400">{ev.id}</span>
                      <span
                        className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium ${severityBadgeClass(
                          ev.severity
                        )}`}
                      >
                        {ev.severity}
                      </span>
                      <span className="text-[11px] text-slate-500 truncate">{ev.sector}</span>
                    </div>
                    <div className="text-[13px] font-medium text-slate-100 truncate">
                      {ev.title}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 truncate">
                      {ev.sourceIpOrNode} &rarr; {ev.target}
                    </div>
                  </div>

                  <div className="shrink-0 text-right space-y-1">
                    <div
                      className={`font-mono text-[10px] font-semibold ${
                        ev.status === "ACTIVE"
                          ? "text-rose-400"
                          : ev.status === "QUARANTINED"
                          ? "text-amber-300"
                          : ev.status === "RESOLVED"
                          ? "text-emerald-400"
                          : "text-sky-300"
                      }`}
                    >
                      {ev.status}
                    </div>
                    <div className="font-mono text-[11px] tabular-nums text-slate-400">
                      {ev.confidence}%
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Dossier Inspector */}
        <div className="lg:col-span-5 rounded-lg border border-[#1f2633] bg-[#0e131b] p-5 space-y-4">
          {selectedEvent ? (
            <>
              <div className="flex items-center justify-between border-b border-[#1f2633] pb-3">
                <div className="font-mono text-xs text-slate-400">{selectedEvent.id}</div>
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${severityBadgeClass(
                    selectedEvent.severity
                  )}`}
                >
                  {selectedEvent.severity}
                </span>
              </div>

              <div>
                <h2 className="text-base font-semibold text-white">{selectedEvent.title}</h2>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                  {selectedEvent.summary}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-3 rounded-md border border-[#1f2633] bg-[#090c10] p-3.5 text-xs">
                <div>
                  <dt className="text-[11px] text-slate-500">Source</dt>
                  <dd className="mt-0.5 font-mono text-slate-200 break-all">
                    {selectedEvent.sourceIpOrNode}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Target</dt>
                  <dd className="mt-0.5 font-mono text-slate-200">{selectedEvent.target}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Sector</dt>
                  <dd className="mt-0.5 text-slate-200">{selectedEvent.sector}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Confidence</dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-sky-400">
                    {selectedEvent.confidence}%
                  </dd>
                </div>
              </dl>

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => updateIncidentStatus(selectedEvent.id, "QUARANTINED")}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20 transition-colors"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Quarantine
                </button>
                <button
                  type="button"
                  onClick={() => updateIncidentStatus(selectedEvent.id, "RESOLVED")}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-500/20 transition-colors"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark Mitigated
                </button>
              </div>
            </>
          ) : (
            <div className="text-xs text-slate-400">Select an incident to inspect.</div>
          )}
        </div>
      </div>
    </div>
  );
}
