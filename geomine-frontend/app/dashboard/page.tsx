"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useBackendData } from "@/lib/use-backend-data";
import { useFleetRecommendations } from "@/lib/use-fleet-recommendations";
import type { Machine } from "@/types/database";
import type { GeneratorHealthSnapshot } from "@/types/metrics";
import {
  AppShell,
  Card,
  StatCard,
  DividerLabel,
  SectionTitle,
  ListRow,
  FleetRow,
  Skeleton,
  CountUp,
  Chip,
  Spinner,
} from "@/app/components/geomine-theme";
import { EmptyState, ActivityTimeline, type ActivityEvent } from "@/app/components/empty-state";
import { InstallPWAButton } from "@/app/components/install-pwa-button";
import { statusFromHealth } from "@/app/components/theme-utils";
import {
  RecommendationBanner,
  LoadingGauges,
  BearingTempStrip,
  FleetFilterChips,
  type FleetFilter,
} from "@/app/components/dashboard-cards";

interface Reading {
  id: string;
  value: string;
  recorded_at: string;
  flagged: boolean;
  machine_id: string;
  machine_name: string;
  parameter_id: string;
  label: string;
  unit: string | null;
}

interface DashboardData {
  machines: Machine[];
  recentReadings: Reading[];
  flaggedReadings: Reading[];
  fleetSnapshot: GeneratorHealthSnapshot[];
}

interface CurrentUserData {
  profile: { role: string } | null;
}

type Range = 7 | 30 | 60;

function relTime(iso: string | null) {
  if (!iso) return "No readings yet";
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60000);
  if (min < 60) return `last reading ${min} min ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `last reading ${hr}h ago`;
  return `last reading ${Math.round(hr / 24)}d ago`;
}

function fmtPct(v: number | null) {
  return v === null || v === undefined ? "-" : `${v}%`;
}

/** Last updated stamp with live dot and relative time */
function LastUpdatedStamp({ lastFetch }: { lastFetch: number | null }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(interval);
  }, []);

  if (!lastFetch) return null;

  const diffMs = now - lastFetch;
  const diffMin = Math.floor(diffMs / 60000);
  const isStale = diffMin > 15;

  let timeAgo: string;
  if (diffMin < 1) timeAgo = "just now";
  else if (diffMin < 60) timeAgo = `${diffMin} min ago`;
  else {
    const hr = Math.floor(diffMin / 60);
    timeAgo = hr < 24 ? `${hr}h ago` : `${Math.floor(hr / 24)}d ago`;
  }

  return (
    <div className="flex items-center gap-1.5 font-mono text-[11px] text-ink-dim" aria-live="polite">
      <span
        className={`h-2 w-2 rounded-full transition-colors ${
          isStale ? "bg-amber" : "bg-green"
        }`}
        aria-hidden="true"
      />
      <span className={isStale ? "text-amber" : "text-ink-dim"}>
        updated {timeAgo}
      </span>
    </div>
  );
}

export default function DashboardPage() {
  const [range, setRange] = useState<Range>(60);
  const [filter, setFilter] = useState<FleetFilter>("all");
  const [lastFetch, setLastFetch] = useState<number | null>(null);
  const [rangeKey, setRangeKey] = useState(0);
  const { data, loading, refetch: originalRefetch } = useBackendData<DashboardData>("/api/dashboard", {
    machines: [],
    recentReadings: [],
    flaggedReadings: [],
    fleetSnapshot: [],
  });
  
  const refetch = () => {
    setLastFetch(Date.now());
    originalRefetch();
  };

  const handleRangeChange = (d: Range) => {
    setRange(d);
    setRangeKey((k) => k + 1);
  };

  const { data: currentUser } = useBackendData<CurrentUserData>("/api/auth/me", {
    profile: null,
  });
  const { machines, recentReadings, flaggedReadings, fleetSnapshot } = data;
  const machineIds = useMemo(() => machines.map((m) => m.id), [machines]);
  const { recommendations, loading: recsLoading } = useFleetRecommendations(machineIds);

  // Apply time-range to the recent/flagged readings (the snapshot metrics
  // already use the full history on the backend).
  const cutoff = useMemo(() => {
    if (range === 60) return 0;
    return Date.now() - range * 24 * 60 * 60 * 1000;
  }, [range]);

  const recentInRange = useMemo(
    () => recentReadings.filter((r) => new Date(r.recorded_at).getTime() >= cutoff),
    [recentReadings, cutoff]
  );
  const flaggedInRange = useMemo(
    () => flaggedReadings.filter((r) => new Date(r.recorded_at).getTime() >= cutoff),
    [flaggedReadings, cutoff]
  );

  // Group flagged readings by machine for D.
  const flaggedByMachine = useMemo(() => {
    const m = new Map<string, { machine: Machine | undefined; readings: Reading[] }>();
    flaggedInRange.forEach((r) => {
      if (!m.has(r.machine_id)) {
        m.set(r.machine_id, { machine: machines.find((x) => x.id === r.machine_id), readings: [] });
      }
      m.get(r.machine_id)!.readings.push(r);
    });
    return [...m.entries()].sort((a, b) => b[1].readings.length - a[1].readings.length);
  }, [flaggedInRange, machines]);

  // Filter chips counts.
const filterCounts = useMemo(() => {
    const out: Record<FleetFilter, number> = { all: fleetSnapshot.length, needs_maintenance: 0, watch: 0, healthy: 0 };
    for (const s of fleetSnapshot) {
      const r = recommendations.get(s.machine_id);
      if (!r) {
        out.watch += 1;
        continue;
      }
      if (r.status === "needs_maintenance") out.needs_maintenance += 1;
      else if (r.status === "watch") out.watch += 1;
      else if (r.status === "healthy") out.healthy += 1;
      else out.watch += 1;
    }
    return out;
  }, [fleetSnapshot, recommendations]);

  // Build activity timeline events from flagged readings and recent readings
  const activityEvents = useMemo((): ActivityEvent[] => {
    const events: ActivityEvent[] = [];
    
    // Add flagged readings
    flaggedInRange.forEach((r) => {
      events.push({
        id: `flagged-${r.id}`,
        type: "flagged_reading",
        timestamp: r.recorded_at,
        machineName: r.machine_name,
        label: `${r.label}: ${r.value} ${r.unit ?? ""}`,
        value: r.value.toString(),
        unit: r.unit ?? undefined,
        flagged: true,
        tone: "red",
      });
    });
    
    // Add recent readings (limit to avoid too many)
    recentInRange.slice(0, 20).forEach((r) => {
      events.push({
        id: `reading-${r.id}`,
        type: "reading",
        timestamp: r.recorded_at,
        machineName: r.machine_name,
        label: `${r.label}: ${r.value} ${r.unit ?? ""}`,
        value: r.value.toString(),
        unit: r.unit ?? undefined,
        flagged: r.flagged,
        tone: r.flagged ? "red" : "green",
      });
    });
    
    return events;
  }, [flaggedInRange, recentInRange]);

  const filteredFleet = useMemo(() => {
    if (filter === "all") return fleetSnapshot;
    return fleetSnapshot.filter((s) => {
      const r = recommendations.get(s.machine_id);
      const status = r?.status ?? "insufficient_data";
      if (filter === "needs_maintenance") return status === "needs_maintenance";
      if (filter === "watch") return status === "watch" || status === "insufficient_data";
      if (filter === "healthy") return status === "healthy";
      return true;
    });
  }, [filter, fleetSnapshot, recommendations]);

  const sites = new Set(machines.map((m) => m.location).filter(Boolean)).size;
  const avgHealth =
    fleetSnapshot.length > 0
      ? Math.round(
          fleetSnapshot.reduce((s, m) => s + (m.health_index ?? 0), 0) / fleetSnapshot.length
        )
      : null;

  return (
    <AppShell active="dashboard" wide>
      {/* Header: title + summary on the left, controls on the right (one compact row) */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h1 className="text-[19px] font-semibold">Fleet overview</h1>
          <div className="text-[12.5px] text-ink-dim">
            {loading ? (
              <Skeleton className="inline-block h-3 w-56 align-middle" />
            ) : (
              <>
                <CountUp value={machines.length} className="text-ink" /> generators
                {sites > 0 ? ` across ${sites} site${sites > 1 ? "s" : ""}` : ""}
                {avgHealth !== null ? <> · avg health <span className="text-ink">{avgHealth}</span></> : ""}
                <> · last {range} days</>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LastUpdatedStamp lastFetch={lastFetch} />
          <div className="flex items-center gap-1 rounded-md border border-line bg-panel p-0.5">
            {([7, 30, 60] as Range[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleRangeChange(d)}
                className={
                  "rounded-[5px] px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.5px] transition " +
                  (range === d
                    ? "bg-cyan text-button-ink"
                    : "text-ink-dim hover:text-ink")
                }
              >
                {d}d
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={refetch}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-md border border-line bg-panel px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.5px] text-ink-dim transition hover:border-line-soft hover:text-ink disabled:opacity-50"
            aria-label="Refresh"
          >
            {loading ? <Spinner size={12} /> : (
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M2 6a4 4 0 0 1 7.5-2M10 6a4 4 0 0 1-7.5 2" />
                <path d="M9.5 1.5v3h-3M2.5 10.5v-3h3" />
              </svg>
            )}
            refresh
          </button>
          <Link href="/reports" className="text-[12.5px] text-cyan hover:underline">
            Export &gt;
          </Link>
          <InstallPWAButton variant="secondary" />
        </div>
      </div>

      {/* Activity timeline */}
      <div className="mb-3">
        <ActivityTimeline events={activityEvents} maxItems={10} />
      </div>

      {/* Row 1: alert banner (full width) */}
      <div className="[&>*]:mb-3">
        <RecommendationBanner
          machines={machines}
          recommendations={recommendations}
          loading={loading || recsLoading}
        />
      </div>

      {/* Row 2: key numbers (one row on desktop) */}
      <div className="mb-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            className="!p-3"
            label="Generators"
            value={loading ? "-" : <CountUp value={machines.length} />}
          />
          <StatCard
            className="!p-3"
            label={`Readings (${range}d)`}
            value={loading ? "-" : <CountUp value={recentInRange.length} />}
          />
          <StatCard
            className="!p-3"
            label={`Flagged (${range}d)`}
            value={loading ? "-" : <CountUp value={flaggedInRange.length} />}
            tone={flaggedInRange.length > 0 ? "amber" : "neutral"}
          />
          <StatCard
            className="!p-3"
            label="Avg health index"
            value={loading ? "-" : avgHealth === null ? "-" : <CountUp value={avgHealth} />}
          />
      </div>

      {/* Row 3: per-generator loading gauges (left) + bearing temperature (right) */}
      <div className="mb-3 proportional-flex-panel">
        <div className="[&>*]:mb-0 [&>div]:h-full proportional-min-h-35">
          <LoadingGauges fleet={fleetSnapshot} loading={loading} />
        </div>
        <div className="[&>*]:mb-0 [&>*]:h-full proportional-min-h-35">
          <BearingTempStrip fleet={fleetSnapshot} loading={loading} />
        </div>
      </div>

      {/* Row 4: generator health list (left) + readings (right). Long lists scroll inside their own panel. */}
      <div className="proportional-flex-panel">
        <section className="proportional-min-h-50">
          <DividerLabel>Generator health · sorted by maintenance priority</DividerLabel>
          <FleetFilterChips value={filter} onChange={setFilter} counts={filterCounts} />
          <Card key={rangeKey} className="proportional-max-h-50 overflow-y-auto !py-1">
            {loading && fleetSnapshot.length === 0 ? (
              <div className="space-y-2 py-3">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12" />
                ))}
              </div>
            ) : filteredFleet.length === 0 ? (
              <EmptyState
                icon="fleet"
                title="No generators match this filter"
                message="Try adjusting your filter or time range to see more generators."
              />
            ) : (
              [...filteredFleet]
                .sort((a, b) => (b.maintenance_priority_score ?? 0) - (a.maintenance_priority_score ?? 0))
                .map((s) => {
                  const status = statusFromHealth(s.health_index);
                  const loc = machines.find((m) => m.id === s.machine_id)?.location;
                  const r = recommendations.get(s.machine_id);
                  const recStatus = r?.status ?? "insufficient_data";
                  const tint = recStatus === "needs_maintenance" ? "red" : recStatus === "watch" ? "amber" : undefined;
                  const reason = r?.reasons?.[0];
                  return (
                    <FleetRow
                      key={s.machine_id}
                      id={s.machine_id}
                      href={`/machines/${s.machine_id}`}
                      name={s.name}
                      sub={`${loc ?? "Site"} - ${relTime(s.last_reading_at)}${r && r.status !== "healthy" ? ` - ${r.status.replace("_", " ")}` : ""}`}
                      status={status}
                      tint={tint}
                      reason={reason}
                      metrics={[
                        { label: "LOADING", value: fmtPct(s.loading_pct) },
                        {
                          label: "HEALTH",
                          value: s.health_index ?? "-",
                          tone: status,
                        },
                        { label: "PRIORITY", value: s.maintenance_priority_score ?? "-" },
                      ]}
                    />
                  );
                })
            )}
          </Card>
        </section>

        <section className="proportional-min-h-50">
          {flaggedByMachine.length > 0 ? (
            <>
              <SectionTitle hint={`${flaggedInRange.length} flagged in last ${range}d`}>
                Out-of-range readings
              </SectionTitle>
              <div className="proportional-max-h-25 overflow-y-auto space-y-3">
                {flaggedByMachine.map(([machineId, group]) => (
                  <Card key={machineId} tint="red" className="!p-0">
                    <Link
                      href={`/machines/${machineId}`}
                      className="flex items-center justify-between border-b border-line-soft px-4 py-2 text-[12.5px] hover:bg-red/5"
                    >
                      <span className="font-medium text-ink">
                        {group.machine?.name ?? "Unknown"}
                        <span className="ml-2 font-mono text-[10px] uppercase tracking-[1px] text-ink-faint">
                          {group.machine?.location ?? ""}
                        </span>
                      </span>
                      <span className="font-mono text-[10.5px] text-red">
                        {group.readings.length} flagged &gt;
                      </span>
                    </Link>
                    {group.readings.map((r) => (
                      <ListRow key={r.id} tint="red">
                        <span className="min-w-0">
                          {r.label}:{" "}
                          <span className="font-mono">{r.value} {r.unit ?? ""}</span>
                        </span>
                        <span className="ml-3 shrink-0 font-mono text-[11px] text-ink-faint">
                          {new Date(r.recorded_at).toLocaleDateString()}
                        </span>
                      </ListRow>
                    ))}
                  </Card>
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              icon="flagged"
              title="No out-of-range readings"
              message="All readings are within expected ranges for the selected time range."
            />
          )}

          <SectionTitle hint={`${recentInRange.length} recent`}>Recent readings</SectionTitle>
          <Card key={rangeKey} className="proportional-max-h-35 overflow-y-auto !py-1">
            {loading ? (
              <div className="space-y-2 py-3">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-7" />
                ))}
              </div>
            ) : recentInRange.length === 0 ? (
              <EmptyState
                icon="readings"
                title="No readings in this range"
                message="No readings have been logged for the selected time range. Try expanding the range or logging a new reading."
              />
            ) : (
              recentInRange.slice(0, 15).map((r) => (
                <ListRow key={r.id}>
                  <span className="min-w-0">
                    <span className="font-medium text-ink">{r.machine_name}</span> -{" "}
                    {r.label}:{" "}
                    <span className="font-mono">{r.value} {r.unit ?? ""}</span>
                  </span>
                  <span className="ml-3 shrink-0 font-mono text-[11px] text-ink-faint">
                    {new Date(r.recorded_at).toLocaleDateString()}
                  </span>
                </ListRow>
              ))
            )}
          </Card>
        </section>
      </div>
    </AppShell>
  );
}
