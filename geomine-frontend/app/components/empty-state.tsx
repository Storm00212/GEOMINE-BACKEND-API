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