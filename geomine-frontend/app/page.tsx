"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getAccessToken } from "@/lib/auth/token-storage";
import { StatCard } from "@/app/components/geomine-theme";
import { ThemeToggle } from "@/app/components/theme-provider";
import { InstallPWAButton } from "@/app/components/install-pwa-button";

export default function Home() {
  const router = useRouter();

  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    const t = getAccessToken();
    setToken(t);
    setLoading(false);
  }, []);

  const hero = useMemo(() => {
    return (
      <div className="min-h-screen bg-base">
        <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
            <div className="mb-4 flex justify-end items-center gap-3">
              <InstallPWAButton variant="secondary" />
              <ThemeToggle />
            </div>

          <div className="relative overflow-hidden rounded-2xl border border-line-soft bg-panel">
            <div className="pointer-events-none absolute inset-0 opacity-70">
              <div className="absolute -top-32 -left-32 h-80 w-80 rounded-full bg-green/20 blur-3xl" />
              <div className="absolute -bottom-28 -right-24 h-96 w-96 rounded-full bg-amber/15 blur-3xl" />
            </div>

            <div className="relative p-8 md:p-12">
              <div className="flex flex-col gap-8 md:flex-row md:items-start">
                <div className="flex-1">
                  <div className="inline-flex items-center gap-3 rounded-full border border-line bg-panel-alt px-4 py-2">
                    <span className="gm-status-halo h-2.5 w-2.5 rounded-full bg-green" />
                    <span className="font-mono text-[11px] tracking-[0.2em] text-ink-dim">
                      PREDICTIVE MAINTENANCE
                    </span>
                  </div>

                  <h1 className="mt-5 text-3xl font-semibold text-ink md:text-5xl tracking-tight">
                    GEOMINE · PMS
                    <br />
                    <span className="text-green italic not-italic md:not-italic md:italic">
                      Fleet health at a glance
                    </span>
                  </h1>
                  <p className="mt-3 max-w-xl text-[13px] font-medium leading-relaxed text-ink md:text-base">
                    Track generator readings, monitor fleet health, and prepare maintenance
                    reports for your team.
                  </p>

                  <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <StatCard label="Generators" value="-" />
                    <StatCard label="Readings (recent)" value="-" />
                    <StatCard label="Flagged" value="-" tone="amber" />
                  </div>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <button
                      className="btn-primary"
                      onClick={() => router.push(token ? "/dashboard" : "/login")}
                    >
                      {token ? "Go to Fleet Overview" : "Sign in to start"}
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => router.push(token ? "/entry" : "/login?mode=signup")}
                    >
                      {token ? "Log a reading" : "Create an account"}
                    </button>
                  </div>

                </div>

                <div className="w-full md:w-[340px]">
                  <div className="rounded-xl border border-line-soft bg-panel-alt p-5">
                    <div className="text-[14px] font-semibold text-ink">Account access</div>
                    <div className="mt-2 text-[12px] leading-relaxed text-ink-faint">
                      Sign in with the work email and password registered for your account.
                    </div>

                    <div className="mt-5 space-y-3">
                      <QuickLink
                        title="Login"
                        subtitle="Use your registered email and password"
                        onClick={() => router.push("/login")}
                      />
                      <QuickLink
                        title="Create an account"
                        subtitle="Register for Miner access"
                        onClick={() => router.push("/login?mode=signup")}
                      />
                      <QuickLink
                        title="Fleet overview"
                        subtitle="For IT and Admin accounts"
                        onClick={() => router.push(token ? "/dashboard" : "/login")}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {!loading && (
                <div className="relative mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-line-soft bg-panel-alt p-5">
                    <div className="font-mono text-[10px] tracking-[0.2em] text-ink-faint">MINER</div>
                    <div className="mt-2 text-[14px] font-semibold text-ink">Create a Miner account</div>
                    <div className="mt-1 text-[12px] leading-relaxed text-ink-dim">
                      Choose Create an account, enter your work email, create a password of at least
                      8 characters, and confirm it. New self-registrations are assigned Miner access.
                    </div>
                  </div>
                  <div className="rounded-xl border border-line-soft bg-panel-alt p-5">
                    <div className="font-mono text-[10px] tracking-[0.2em] text-ink-faint">IT / ADMIN</div>
                    <div className="mt-2 text-[14px] font-semibold text-ink">Create an Admin account</div>
                    <div className="mt-1 text-[12px] leading-relaxed text-ink-dim">
                      Choose Create an account and select Admin as your role during sign-up. New
                      self-registrations can register as Miner or Admin.
                    </div>
                  </div>
                </div>
              )}

              <div className="relative mt-10">
                <div className="mb-4 text-center">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-ink-faint">PRODUCT PREVIEW</span>
                  <h2 className="mt-2 text-[22px] font-semibold text-ink md:text-3xl">Dashboard in action</h2>
                </div>
                <div className="relative rounded-xl border border-line-soft bg-panel overflow-hidden">
                  {previewError ? (
                    <div className="aspect-video flex flex-col items-center justify-center p-8 bg-panel-alt">
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-ink-faint/50" aria-hidden="true">
                        <rect x="2" y="3" width="20" height="14" rx="2" />
                        <path d="M8 21h8M12 17v4" strokeLinecap="round" />
                      </svg>
                      <p className="mt-3 text-[13px] text-ink-dim">Preview image not available</p>
                      <p className="mt-1 text-[11px] text-ink-faint">Add <code className="font-mono text-[10px] bg-base/50 px-1 rounded">public/dashboard-preview.png</code> for a real screenshot</p>
                    </div>
                  ) : (
                    <img
                      src="/dashboard-preview.png"
                      alt="GEOMINE PMS Dashboard showing fleet overview with generators, health gauges, and readings"
                      className="w-full h-auto object-cover"
                      onError={(e) => {
                        setPreviewError(true);
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                  <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-base/60 via-transparent to-transparent" />
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-line-soft bg-panel-alt p-5">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-green mb-3" aria-hidden="true">
                    <path d="M3 3v18h18" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="m19 9-5 5-4-4-3 3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <h3 className="text-[15px] font-semibold text-ink">Log readings fast</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-dim">
                    One-tap entry for current, voltage, speed, temperature and power factor. Out-of-range values flagged instantly.
                  </p>
                </div>
                <div className="rounded-xl border border-line-soft bg-panel-alt p-5">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-green mb-3" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <h3 className="text-[15px] font-semibold text-ink">Health at a glance</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-dim">
                    Fleet dashboard with health index, loading gauges, bearing temps and priority scores - all sortable and filterable.
                  </p>
                </div>
                <div className="rounded-xl border border-line-soft bg-panel-alt p-5">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-green mb-3" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M16 13H8" strokeLinecap="round" />
                    <path d="M16 17H8" strokeLinecap="round" />
                    <path d="M10 9H8" strokeLinecap="round" />
                  </svg>
                  <h3 className="text-[15px] font-semibold text-ink">Export & report</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-dim">
                    CSV export for any generator and date range. Maintenance reports generated from flagged readings and recommendations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }, [router, token, loading, previewError]);

  return hero;
}

function QuickLink({
  title,
  subtitle,
  onClick,
}: {
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-lg border border-line-soft bg-base/30 p-3 text-left transition hover:bg-base/50"
    >
      <div className="text-[13px] font-semibold text-ink">{title}</div>
      <div className="mt-1 text-[12px] text-ink-faint">{subtitle}</div>
    </button>
  );
}