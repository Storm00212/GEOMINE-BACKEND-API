"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearAccessToken } from "@/lib/auth/token-storage";
import { HelpAssistant } from "./help-assistant";
import { ThemeToggle } from "./theme-provider";
import {
  StatusTone,
  TONE_TEXT,
  TONE_DOT,
  TONE_LABEL,
  statusFromHealth,
} from "./theme-utils";

export type { StatusTone } from "./theme-utils";
export { statusFromHealth, TONE_LABEL } from "./theme-utils";

export const TONE_ICON: Record<StatusTone, React.ReactNode> = {
  green: (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M13 4L6 11l-3-3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  amber: (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M8 2v8M8 12v2" strokeLinecap="round" />
      <path d="M4 12h8" strokeLinecap="round" />
    </svg>
  ),
  red: (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="8" cy="8" r="6" />
      <path d="M8 5v4M8 11v1" strokeLinecap="round" />
    </svg>
  ),
  cyan: (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="8" cy="8" r="6" />
      <path d="M8 5v4M8 11v1" strokeLinecap="round" />
    </svg>
  ),
  neutral: (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="8" cy="8" r="6" />
      <path d="M8 5v4M8 11v1" strokeLinecap="round" />
    </svg>
  ),
};

export type NavKey = "entry" | "dashboard" | "machines" | "reports";

const NAV_ITEMS: { key: NavKey; label: string; role: string; href: string }[] = [
  { key: "entry", label: "Log a reading", role: "MINER", href: "/entry" },
  { key: "dashboard", label: "Fleet overview", role: "IT · ADMIN", href: "/dashboard" },
  { key: "machines", label: "Generator", role: "IT · ADMIN", href: "/machines" },
  { key: "reports", label: "Export data", role: "IT · ADMIN", href: "/reports" },
];

export function toneText(tone: StatusTone) {
  return TONE_TEXT[tone];
}

export function toneDot(tone: StatusTone) {
  return TONE_DOT[tone];
}

/* ------------------------------------------------------------------ */
/* App shell: fixed sidebar + mobile top bar + scrollable main content */
/* ------------------------------------------------------------------ */

export function AppShell({
  active,
  user,
  wide = false,
  children,
}: {
  active: NavKey;
  user?: { initials?: string; role?: string };
  /** Use the full available width instead of the 900px reading column (dashboards). */
  wide?: boolean;
  children: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const initials = user?.initials ?? "SK";
  const role = user?.role ?? "IT";

  return (
    <div className="min-h-screen bg-base text-ink">
      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-line-soft bg-side px-4 md:hidden">
        <Link href="/dashboard" className="text-[15px] font-semibold tracking-[0.5px]">
          GEOMINE<span className="text-amber"> · PMS</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle className="h-9 px-2 text-[10px] xs:px-3" />
          <button
            type="button"
            aria-label="Toggle navigation"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-line text-ink-dim"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
              {menuOpen ? (
                <>
                  <line x1="4" y1="4" x2="14" y2="14" />
                  <line x1="14" y1="4" x2="4" y2="14" />
                </>
              ) : (
                <>
                  <line x1="3" y1="5" x2="15" y2="5" />
                  <line x1="3" y1="9" x2="15" y2="9" />
                  <line x1="3" y1="13" x2="15" y2="13" />
                </>
              )}
            </svg>
          </button>
        </div>
      </header>

      {/* Fixed sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[220px] flex-col border-r border-line-soft bg-side p-6 md:flex">
        <Sidebar active={active} initials={initials} role={role} />
      </aside>

      {/* Mobile slide-down nav */}
      {menuOpen && (
        <nav className="fixed inset-x-0 top-14 z-20 border-b border-line-soft bg-side md:hidden">
          <Sidebar active={active} initials={initials} role={role} onNavigate={() => setMenuOpen(false)} />
        </nav>
      )}

      {/* Main content - scrolls independently of the fixed sidebar */}
      <main
        className={
          "min-h-screen px-4 pb-16 pt-20 md:ml-[220px] md:pb-10 " +
          (wide
            ? "md:max-w-none md:px-6 md:py-5 xl:px-8"
            : "md:max-w-[900px] md:px-10 md:py-8")
        }
      >
        {children}
      </main>
      <HelpAssistant />
    </div>
  );
}

function Sidebar({
  active,
  initials,
  role,
  onNavigate,
}: {
  active: NavKey;
  initials: string;
  role: string;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();

  function handleLogout() {
    clearAccessToken();
    router.replace("/login");
  }

  return (
    <div className="flex h-full flex-col">
      <div className="mb-5 border-b border-line-soft pb-6">
        <div className="px-2 text-[17px] font-semibold tracking-[0.5px]">
          GEOMINE<span className="text-amber"> · PMS</span>
        </div>
        <div className="mt-1 px-2 font-mono text-[10px] tracking-[1.2px] text-ink-faint">
          PREDICTIVE MAINTENANCE
        </div>
      </div>

      <div className="mt-1 flex-1">
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.key;
          return (
            <Link
              key={item.key}
              href={item.href}
              onClick={onNavigate}
              className={
                "mb-1 flex flex-col gap-[2px] rounded-md border border-transparent px-3 py-2 transition " +
                (isActive
                  ? "border-line bg-panel-alt"
                  : "hover:bg-panel-alt")
              }
            >
              <span className="text-[13.5px] font-medium text-ink-dim">
                {item.label}
              </span>
              <span className="font-mono text-[9.5px] tracking-[0.8px] text-ink-faint">
                {item.role}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mb-4 hidden md:block">
        <ThemeToggle className="w-full justify-start" />
      </div>

      <div className="flex items-center gap-3 border-t border-line-soft pt-4">
        <div className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-cyan-dim font-semibold text-[11px] text-cyan">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] font-medium">Session</div>
          <div className="font-mono text-[9.5px] text-ink-faint">{role}</div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-md border border-line px-2 py-1 font-mono text-[9.5px] tracking-[0.8px] text-ink-faint transition hover:border-red hover:text-red"
        >
          LOG OUT
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Loading + animation primitives                                    */
/* ------------------------------------------------------------------ */

export function Skeleton({
  className = "",
  rounded = "rounded-md",
}: {
  className?: string;
  rounded?: string;
}) {
  return (
    <div
      className={
        "relative overflow-hidden bg-panel-alt " +
        rounded +
        " " +
        className
      }
      aria-hidden
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgb(var(--ink) / 0.05) 50%, transparent 100%)",
          animation: "skeleton-shimmer 1.4s ease-in-out infinite",
        }}
      />
    </div>
  );
}

export function Spinner({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="animate-spin"
      aria-hidden
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="3"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * CountUp — animates a numeric value from 0 to target over `duration` ms.
 * Used in stat cards to make the dashboard feel alive. Returns the raw
 * value (not formatted) so callers can pre-format.
 */
export function CountUp({
  value,
  duration = 700,
  className = "",
}: {
  value: number | null | undefined;
  duration?: number;
  className?: string;
}) {
  const [display, setDisplay] = useState(0);
  const startedAtRef = React.useRef<number | null>(null);
  const rafRef = React.useRef<number | null>(null);

  useEffect(() => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      setDisplay(0);
      return;
    }
    startedAtRef.current = null;
    const animate = (ts: number) => {
      if (startedAtRef.current === null) startedAtRef.current = ts;
      const elapsed = ts - startedAtRef.current;
      const t = Math.min(1, elapsed / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setDisplay(value);
      }
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [value, duration]);

  return <span className={"tabular-nums " + className}>{Math.round(display)}</span>;
}

export function Chip({
  active,
  onClick,
  children,
  tone = "neutral",
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  tone?: "neutral" | "green" | "amber" | "red";
}) {
  const activeMap: Record<string, string> = {
    green: "border-green/60 bg-green-dim/40 text-green",
    amber: "border-amber/60 bg-amber-dim/40 text-amber",
    red: "border-red/60 bg-red-dim/40 text-red",
    neutral: "border-cyan/60 bg-cyan-dim/40 text-cyan",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "rounded-full border px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.6px] transition " +
        (active
          ? activeMap[tone]
          : "border-line bg-panel text-ink-dim hover:border-line-soft hover:text-ink")
      }
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Primitive building blocks                                          */
/* ------------------------------------------------------------------ */

export function Card({
  children,
  tint,
  className = "",
}: {
  children: React.ReactNode;
  tint?: "red" | "amber";
  className?: string;
}) {
  const tintClass =
    tint === "red"
      ? "bg-red-dim border-status-red"
      : tint === "amber"
        ? "bg-amber-dim/40 border-status-amber"
        : "bg-panel border-line-soft";
  return (
    <div className={"rounded-lg border p-4 " + tintClass + " " + className}>{children}</div>
  );
}

export function DividerLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-4 font-mono text-[10.5px] uppercase tracking-[1px] text-ink-faint">
      {children}
    </div>
  );
}

export function SectionTitle({
  children,
  hint,
}: {
  children: React.ReactNode;
  hint?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-baseline justify-between">
      <h2 className="text-[15px] font-semibold text-ink">{children}</h2>
      {hint && <span className="font-mono text-[10.5px] text-ink-faint">{hint}</span>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  tone = "neutral",
  className = "",
}: {
  label: string;
  value: React.ReactNode;
  tone?: StatusTone;
  className?: string;
}) {
  return (
    <div className={"rounded-lg border border-line-soft bg-panel p-4 " + className}>
      <div className="text-[11.5px] text-ink-dim">{label}</div>
      <div className={"mt-1.5 font-mono text-2xl font-semibold tabular-nums " + TONE_TEXT[tone]}>
        {value}
      </div>
    </div>
  );
}

export function MetricTile({
  label,
  value,
  hint,
  tone = "neutral",
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: StatusTone;
}) {
  return (
    <div className="rounded-md bg-panel-alt p-3">
      <div className="text-[10.5px] leading-[1.3] text-ink-dim">{label}</div>
      <div className={"mt-1 font-mono text-[15px] font-semibold tabular-nums " + TONE_TEXT[tone]}>
        {value}
      </div>
      {hint && <div className="mt-0.5 font-mono text-[9.5px] text-ink-faint">{hint}</div>}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <label htmlFor={htmlFor} className="mb-1.5 block text-[12.5px] font-medium text-ink-dim">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-ink-faint">{hint}</p>}
    </div>
  );
}

const INPUT_CLASS =
  "w-full rounded-md border border-line bg-panel-alt px-3 py-2 text-[13.5px] text-ink placeholder:text-ink-faint transition focus:border-cyan focus:outline-none focus:ring-1 focus:ring-cyan/40";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { className = "", ...rest } = props;
  return <input className={INPUT_CLASS + " " + className} {...rest} />;
}

export function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const { className = "", children, ...rest } = props;
  return (
    <select className={INPUT_CLASS + " " + className} {...rest}>
      {children}
    </select>
  );
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost";
}) {
  const base =
    "w-full rounded-md px-4 py-2.5 text-[13.5px] font-semibold transition disabled:opacity-50";
  const styles =
    variant === "ghost"
      ? "border border-line bg-transparent text-ink hover:bg-panel-alt"
      : "bg-cyan text-button-ink hover:opacity-90";
  return (
    <button className={base + " " + styles + " " + className} {...rest}>
      {children}
    </button>
  );
}

export function StatusDot({ tone }: { tone: StatusTone }) {
  return <span className={TONE_DOT[tone]} />;
}

export interface StatusIndicatorProps {
  tone: StatusTone;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  showIcon?: boolean;
  className?: string;
}

/**
 * Unified status indicator with dot, label, and icon.
 * Ensures color is never the only signal (WCAG 1.4.1).
 */
export function StatusIndicator({
  tone,
  size = "md",
  showLabel = true,
  showIcon = true,
  className = "",
}: StatusIndicatorProps) {
  const sizeClasses = {
    sm: "gap-1.5 text-[11px]",
    md: "gap-2 text-[12.5px]",
    lg: "gap-2.5 text-[13.5px]",
  };
  const iconSizes = {
    sm: 10,
    md: 12,
    lg: 14,
  };

  return (
    <span
      className={
        "inline-flex items-center font-medium " +
        TONE_TEXT[tone] +
        " " +
        sizeClasses[size] +
        " " +
        className
      }
      role="status"
      aria-label={`${TONE_LABEL[tone]} status`}
    >
      <span className={TONE_DOT[tone]} aria-hidden="true" />
      {showIcon && (
        <span className="flex-shrink-0" aria-hidden="true">
          {TONE_ICON[tone]}
        </span>
      )}
      {showLabel && <span>{TONE_LABEL[tone]}</span>}
    </span>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: StatusTone;
}) {
  const map: Record<StatusTone, string> = {
    green: "bg-green-dim text-green border-status-green",
    amber: "bg-amber-dim text-amber border-status-amber",
    red: "bg-red-dim text-red border-status-red",
    cyan: "bg-cyan-dim text-cyan border-status-cyan",
    neutral: "bg-panel-alt text-ink-dim border-line",
  };
  return (
    <span
      className={
        "inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-[0.5px] " +
        map[tone]
      }
    >
      {children}
    </span>
  );
}

export function AlertBox({
  children,
  tint = "red",
}: {
  children: React.ReactNode;
  tint?: "red" | "amber";
}) {
  const cls =
    tint === "red"
      ? "border-status-red bg-red-dim text-red"
      : "border-status-amber bg-amber-dim/40 text-amber";
  return (
    <div className={"flex gap-2.5 rounded-lg border p-3 text-[12.5px] " + cls}>
      <span className="font-mono font-semibold">!</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Fleet list row                                                     */
/* ------------------------------------------------------------------ */

export function FleetRow({
  id,
  href,
  name,
  sub,
  status,
  metrics,
  canDelete,
  onDelete,
  tint,
  reason,
}: {
  id?: string;
  href: string;
  name: string;
  sub?: string;
  status: StatusTone;
  metrics: { label: string; value: string | number; tone?: StatusTone }[];
  canDelete?: boolean;
  onDelete?: (id: string) => Promise<void>;
  /** Row tint for "Act now" grouping: "red" (Act), "amber" (Watch), or undefined */
  tint?: "red" | "amber";
  /** Short reason text for generators needing action */
  reason?: string;
}) {
  const [deleting, setDeleting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = React.useRef<HTMLButtonElement>(null);
  const rowRef = React.useRef<HTMLDivElement>(null);

  async function handleDelete() {
    if (!window.confirm("Delete this generator?")) return;
    if (!onDelete || !id) return;
    setDeleting(true);
    try {
      await onDelete(id);
    } finally {
      setDeleting(false);
    }
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  function toggleMenu(e: React.MouseEvent | React.FocusEvent) {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpen((v) => !v);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      closeMenu();
    }
  }

  // Close menu when clicking outside
  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const tintClasses = {
    red: "bg-red-dim/30 border-status-red",
    amber: "bg-amber-dim/30 border-status-amber",
    undefined: "hover:bg-panel-alt/50",
  };

  const logReadingHref = id ? `/entry?machine=${id}` : "/entry";
  const reportHref = id ? `/reports?machine=${id}` : "/reports";

  return (
    <div
      ref={rowRef}
      className={
        "relative flex items-center justify-between border-b border-line-soft px-2 py-3 last:border-b-0 group " +
        (tint === "red"
          ? "bg-red-dim/30 border-status-red"
          : tint === "amber"
          ? "bg-amber-dim/30 border-status-amber"
          : "hover:bg-panel-alt/50")
      }
      onMouseEnter={() => setMenuOpen(true)}
      onMouseLeave={() => setMenuOpen(false)}
      onFocus={(e) => {
        if (e.currentTarget === e.target) setMenuOpen(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setTimeout(() => setMenuOpen(false), 100);
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <Link
        href={href}
        className="flex flex-1 min-w-0 items-center justify-between border-b border-line-soft px-2 py-3 last:border-b-0"
        onMouseEnter={() => setMenuOpen(true)}
        onFocus={() => setMenuOpen(true)}
      >
        <div className="flex min-w-0 items-center gap-3">
          <StatusDot tone={status} />
          <div className="min-w-0">
            <div className="truncate text-[13.5px] font-medium text-ink">{name}</div>
            {sub && <div className="mt-0.5 truncate text-[11px] text-ink-faint">{sub}</div>}
            {reason && <div className="mt-0.5 truncate text-[11px] text-amber">{reason}</div>}
          </div>
        </div>
        <div className="flex items-center gap-5 sm:gap-7">
          {metrics.map((m) => (
            <div key={m.label} className="text-right">
              <div className="font-mono text-[9.5px] uppercase tracking-[0.5px] text-ink-faint">
                {m.label}
              </div>
              <div className={"font-mono text-[13px] font-semibold tabular-nums " + TONE_TEXT[m.tone ?? "neutral"]}>
                {m.value}
              </div>
            </div>
          ))}
          {canDelete && onDelete && id && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleDelete();
              }}
              disabled={deleting}
              className="rounded-md border border-line bg-red-dim px-2 py-1.5 text-[11px] font-semibold text-red hover:bg-red/10 transition disabled:opacity-50"
              aria-label={`Delete ${name}`}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          )}
        </div>
      </Link>

      {/* Quick actions menu */}
      <div className="relative">
        <button
          ref={menuRef}
          type="button"
          aria-label="Quick actions for generator"
          aria-expanded={menuOpen}
          aria-haspopup="true"
          onClick={toggleMenu}
          onFocus={() => setMenuOpen(true)}
          onBlur={() => setTimeout(() => setMenuOpen(false), 100)}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-ink-faint transition hover:border-line hover:bg-panel-alt hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-base md:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <circle cx="8" cy="3" r="1.5" fill="currentColor" />
            <circle cx="8" cy="8" r="1.5" fill="currentColor" />
            <circle cx="8" cy="13" r="1.5" fill="currentColor" />
          </svg>
        </button>

        {menuOpen && (
          <div
            className="absolute right-0 top-full mt-1 z-10 min-w-[160px] rounded-md border border-line bg-panel shadow-lg overflow-hidden"
            role="menu"
          >
            <Link
              href={logReadingHref}
              role="menuitem"
              tabIndex={-1}
              onClick={closeMenu}
              className="block px-3 py-2 text-[12.5px] text-ink hover:bg-panel-alt focus-visible:outline-none focus-visible:bg-panel-alt"
            >
              Log reading
            </Link>
            <Link
              href={reportHref}
              role="menuitem"
              tabIndex={-1}
              onClick={closeMenu}
              className="block px-3 py-2 text-[12.5px] text-ink hover:bg-panel-alt focus-visible:outline-none focus-visible:bg-panel-alt"
            >
              Create maintenance report
            </Link>
            <Link
              href={href}
              role="menuitem"
              tabIndex={-1}
              onClick={closeMenu}
              className="block px-3 py-2 text-[12.5px] text-ink hover:bg-panel-alt focus-visible:outline-none focus-visible:bg-panel-alt"
            >
              View history
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export function ListRow({
  children,
  tint,
}: {
  children: React.ReactNode;
  tint?: "red" | "amber";
}) {
  const cls = tint === "red" ? "text-red" : tint === "amber" ? "text-amber" : "text-ink-dim";
  return (
    <div className={"flex items-center justify-between gap-3 border-b border-line-soft px-2 py-2.5 text-[12.5px] last:border-b-0 " + cls}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Standalone auth layout (login / signup / reset)                    */
/* ------------------------------------------------------------------ */

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-base px-4 py-10">
      <div className="fixed right-4 top-4 z-20">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-[400px]">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="text-[19px] font-semibold tracking-[0.5px]">
            GEOMINE<span className="text-amber"> · PMS</span>
          </div>
          <div className="mt-1 font-mono text-[10px] tracking-[1.2px] text-ink-faint">
            PREDICTIVE MAINTENANCE
          </div>
        </div>

        <div className="rounded-xl border border-line-soft bg-panel p-6 shadow-2xl shadow-black/30">
          <h1 className="text-[18px] font-semibold text-ink">{title}</h1>
          {subtitle && <p className="mt-1 text-[13px] text-ink-dim">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>

        <p className="mt-4 text-center font-mono text-[10px] tracking-[0.5px] text-ink-faint">
          SECURE SESSION · JWT AUTHENTICATED
        </p>
      </div>
    </div>
  );
}

export function AuthMessage({
  status,
  message,
}: {
  status: "error" | "success" | "info";
  message: string;
}) {
  const cls =
    status === "error"
      ? "border-status-red bg-red-dim text-red"
      : status === "success"
        ? "border-status-green bg-green-dim text-green"
        : "border-line bg-panel-alt text-ink-dim";
  return (
    <div className={"mt-4 rounded-md border px-3 py-2.5 text-[12.5px] " + cls}>{message}</div>
  );
}

/* ------------------------------------------------------------------ */
/* Radial health gauge (SVG)                                          */
/* ------------------------------------------------------------------ */

export function HealthGauge({
  value,
  size = 88,
}: {
  value: number | null | undefined;
  size?: number;
}) {
  const tone = statusFromHealth(value);
  const color =
    tone === "green"
      ? "rgb(var(--green))"
      : tone === "amber"
        ? "rgb(var(--amber))"
        : tone === "red"
          ? "rgb(var(--red))"
          : "rgb(var(--ink-faint))";
  const stroke = 7;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = value === null || value === undefined ? 0 : Math.max(0, Math.min(100, value));
  const offset = c - (pct / 100) * c;
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(false);
    // Trigger reflow to restart animation
    requestAnimationFrame(() => setAnimate(true));
  }, [value]);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--line))" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={animate ? offset : c}
          style={{
            transition: "stroke-dashoffset 0.6s ease-out",
            transformOrigin: "center",
          }}
          className={animate ? "animate-gauge-sweep" : ""}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-[18px] font-semibold tabular-nums animate-countup" style={{ color }}>
          {value === null || value === undefined ? "-" : value}
        </span>
        <span className="font-mono text-[8px] uppercase tracking-[1px] text-ink-faint">health</span>
      </div>
    </div>
  );
}
