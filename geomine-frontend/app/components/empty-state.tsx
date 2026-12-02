"use client";

import React from "react";

/**
 * EmptyState — friendly empty state with icon and message.
 * Used for lists with no data (flagged readings, recent readings, filtered fleet).
 */
export interface EmptyStateProps {
  /** Icon name: "readings" | "flagged" | "fleet" | "generators" | "search" */
  icon: "readings" | "flagged" | "fleet" | "generators" | "search";
  title: string;
  message: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  message,
  action,
  className = "",
}: EmptyStateProps) {
  function getIcon(iconType: EmptyStateProps["icon"]) {
    switch (iconType) {
      case "readings":
        return (
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M3 3v18h18" strokeLinecap="round" strokeLinejoin="round" />
            <path d="m19 9-5 5-4-4-3 3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case "flagged":
        return (
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <path d="M12 9v4M12 17h.01" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case "fleet":
        return (
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <rect x="2" y="6" width="20" height="12" rx="2" />
            <path d="M6 6v12M18 6v12" strokeLinecap="round" />
            <circle cx="6" cy="18" r="2" />
            <circle cx="18" cy="18" r="2" />
          </svg>
        );
      case "generators":
        return (
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <rect x="2" y="6" width="20" height="12" rx="2" />
            <path d="M6 6v12M18 6v12" strokeLinecap="round" />
            <circle cx="6" cy="18" r="2" />
            <circle cx="18" cy="18" r="2" />
            <path d="M12 2v4M12 18v4" strokeLinecap="round" />
          </svg>
        );
      case "search":
        return (
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
          </svg>
        );
      default:
        return null;
    }
  }

  return (
    <div className={"flex flex-col items-center justify-center py-10 px-4 text-center " + className}>
      <div className="mb-4 text-ink-faint/50">{getIcon(icon)}</div>
      <h3 className="mb-1.5 text-[15px] font-semibold text-ink">{title}</h3>
      <p className="text-[13px] text-ink-dim max-w-xs">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/**
 * ActivityTimeline — compact panel listing recent events in time order.
 * Events: flagged readings, recent readings.
 * Uses data already fetched by the dashboard (flaggedReadings, recentReadings).
 * Shows times in user's locale.
 */
export interface ActivityEvent {
  id: string;
  type: "flagged_reading" | "reading";
  timestamp: string;
  machineName: string;
  label: string;
  value?: string;
  unit?: string;
  flagged?: boolean;
  tone?: "green" | "amber" | "red" | "cyan" | "neutral";
}

export interface ActivityTimelineProps {
  events: ActivityEvent[];
  maxItems?: number;
  className?: string;
}

export function ActivityTimeline({
  events,
  maxItems = 10,
  className = "",
}: ActivityTimelineProps) {
  const sorted = [...events]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, maxItems);

  if (sorted.length === 0) {
    return (
      <div className={"px-2 py-6 text-[13px] text-ink-faint text-center " + className}>
        No recent activity.
      </div>
    );
  }

  return (
    <div className={"space-y-3 " + className}>
      {sorted.map((event) => {
        const date = new Date(event.timestamp);
        const isFlagged = event.type === "flagged_reading";
        const tone = event.tone ?? (isFlagged ? "red" : "green");

        return (
          <div key={event.id} className="flex items-start gap-3">
            <div className={`flex-shrink-0 w-2 h-2 mt-2.5 rounded-full bg-[rgb(var(--${tone === "red" ? "red" : tone === "amber" ? "amber" : "green"}))]`} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-[13px] text-ink">{event.machineName}</span>
                <span className="font-mono text-[11px] text-ink-faint">{date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })} · {date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[12.5px] text-ink-dim">
                <span>{event.label}</span>
                {event.value !== undefined && (
                  <>
                    <span className="font-mono">{event.value}</span>
                    {event.unit && <span className="font-mono text-[11px]">{event.unit}</span>}
                  </>
                )}
                {isFlagged && <span className="rounded px-1 font-mono text-[9.5px] text-red bg-red-dim">OUT OF RANGE</span>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}