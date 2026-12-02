"use client";

import { useState, useEffect, useRef } from "react";

export function InstallPWAButton({
  className = "",
  showLabel = true,
  variant = "primary",
}: {
  className?: string;
  showLabel?: boolean;
  variant?: "primary" | "secondary" | "ghost";
} = {}) {
  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const isIOS = typeof navigator !== "undefined" && /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isStandalone = typeof window !== "undefined" && window.matchMedia("(display-mode: standalone)").matches;

  useEffect(() => {
    // Check if already installed
    if (isStandalone || localStorage.getItem("pwa-installed") === "true") {
      setIsInstalled(true);
      return;
    }

    // Listen for beforeinstallprompt event (Chrome/Edge/Opera on Android/desktop)
    const handleBeforeInstallPrompt = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      deferredPromptRef.current = e;
      setCanInstall(true);
    };

    // Listen for appinstalled event
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setCanInstall(false);
      deferredPromptRef.current = null;
      localStorage.setItem("pwa-installed", "true");
    };

    // iOS Safari detection - show install instructions instead
    const isIOSStandalone = isIOS && (navigator as any).standalone === true;
    if (isIOSStandalone) {
      setIsInstalled(true);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt as EventListener);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt as EventListener);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [isStandalone, isIOS]);

  const handleInstall = async () => {
    if (!deferredPromptRef.current) return;

    const promptEvent = deferredPromptRef.current;
    deferredPromptRef.current = null;
    setCanInstall(false);

    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
        localStorage.setItem("pwa-installed", "true");
      } else {
        setCanInstall(true);
        deferredPromptRef.current = promptEvent;
      }
    } catch (error) {
      console.error("PWA install failed:", error);
      setCanInstall(true);
    }
  };

  // Don't show if already installed or not supported
  if (isInstalled || (!canInstall && !isIOS)) {
    return null;
  }

  // iOS Safari - show custom install instructions
  if (isIOS && !isStandalone) {
    const [showIOSInstructions, setShowIOSInstructions] = useState(false);

    return (
      <button
        type="button"
        onClick={() => setShowIOSInstructions(true)}
        className={
          "inline-flex items-center gap-2 rounded-md border border-line bg-panel px-4 py-2 text-[13px] font-medium text-ink transition hover:border-cyan hover:text-cyan focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan " +
          className
        }
      >
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M10 2.5v5M10 12.5v5M17.5 10H2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10 2.5l2.5 2.5M10 2.5l-2.5 2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {showLabel && <span>Install App</span>}
      </button>
    );
  }

  // Standard install button for Chrome/Edge/Opera
  const variantClasses = {
    primary: "bg-cyan text-white hover:bg-cyan/90",
    secondary: "border border-line bg-panel hover:bg-panel-alt",
    ghost: "text-ink hover:bg-panel-alt",
  };

  return (
    <button
      type="button"
      onClick={handleInstall}
      className={
        "inline-flex items-center gap-2 rounded-md border px-4 py-2 text-[13px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan " +
        variantClasses[variant] +
        " " +
        className
      }
      aria-label="Install GEOMINE PMS app"
    >
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M10 2.5v5M10 12.5v5M17.5 10H2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10 2.5l2.5 2.5M10 2.5l-2.5 2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {showLabel && <span>Install App</span>}
    </button>
  );
}

// Type declaration for beforeinstallprompt event
declare global {
  interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[];
    readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
    prompt(): Promise<void>;
  }
}