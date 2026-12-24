import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type OsFamily = "ios" | "android" | "windows" | "macos" | "linux";
export type BrowserKind = "safari" | "chromium" | "firefox" | "samsung" | "other";

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

interface PwaInstallContextValue {
  isInstalled: boolean;
  isModalOpen: boolean;
  canNativeInstall: boolean;
  os: OsFamily;
  browser: BrowserKind;
  openInstallModal: () => void;
  closeInstallModal: (permanent?: boolean) => void;
  triggerNativeInstall: () => Promise<"accepted" | "dismissed" | "unavailable">;
  installOrShowInstructions: () => Promise<void>;
}

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null);

const DISMISS_STORAGE_KEY = "refsystem_pwa_dismissed_until";
const SNOOZE_MS = 24 * 60 * 60 * 1000; // 24 hours
const PERMANENT_DISMISS_MS = 365 * 24 * 60 * 60 * 1000; // 1 year
const AUTO_POPUP_DELAY_MS = 2500;

function checkIsStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches ||
    window.matchMedia("(display-mode: minimal-ui)").matches ||
    nav.standalone === true ||
    document.referrer.startsWith("android-app://")
  );
}

function detectPlatform(): { os: OsFamily; browser: BrowserKind } {
  if (typeof window === "undefined") {
    return { os: "windows", browser: "chromium" };
  }

  const ua = window.navigator.userAgent;
  const platform = window.navigator.platform || "";
  const isIpadOs = platform === "MacIntel" && window.navigator.maxTouchPoints > 1;

  let os: OsFamily = "windows";
  if (/iPad|iPhone|iPod/i.test(ua) || isIpadOs) {
    os = "ios";
  } else if (/Android/i.test(ua)) {
    os = "android";
  } else if (/Mac/i.test(platform) || /Macintosh|Mac OS X/i.test(ua)) {
    os = "macos";
  } else if (/Linux|X11|CrOS/i.test(platform) || /Linux|CrOS/i.test(ua)) {
    os = "linux";
  }

  let browser: BrowserKind = "other";
  if (/SamsungBrowser/i.test(ua)) {
    browser = "samsung";
  } else if (/Firefox|FxiOS/i.test(ua)) {
    browser = "firefox";
  } else if (/Edg|EdgiOS|EdgA|OPR|Brave|Chrome|CriOS/i.test(ua)) {
    browser = "chromium";
  } else if (/Safari/i.test(ua)) {
    browser = "safari";
  }

  return { os, browser };
}

export const PwaInstallProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isInstalled, setIsInstalled] = useState<boolean>(() => checkIsStandalone());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const { os, browser } = useMemo(() => detectPlatform(), []);

  useEffect(() => {
    const mediaQueries = [
      window.matchMedia("(display-mode: standalone)"),
      window.matchMedia("(display-mode: window-controls-overlay)"),
      window.matchMedia("(display-mode: minimal-ui)"),
    ];

    const syncInstalledState = () => {
      const installed = checkIsStandalone();
      setIsInstalled(installed);
      if (installed) {
        setIsModalOpen(false);
        setDeferredPrompt(null);
      }
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setIsModalOpen(false);
      setDeferredPrompt(null);
    };

    mediaQueries.forEach((mq) => mq.addEventListener("change", syncInstalledState));
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      mediaQueries.forEach((mq) => mq.removeEventListener("change", syncInstalledState));
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  // Auto-show popup after short delay if not installed and not snoozed/dismissed
  useEffect(() => {
    if (isInstalled) return;

    let dismissedUntil = 0;
    try {
      dismissedUntil = Number(localStorage.getItem(DISMISS_STORAGE_KEY) || "0");
    } catch {
      dismissedUntil = 0;
    }

    if (Date.now() < dismissedUntil) return;

    const timer = window.setTimeout(() => {
      if (!checkIsStandalone()) {
        setIsModalOpen(true);
      }
    }, AUTO_POPUP_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [isInstalled]);

  const openInstallModal = useCallback(() => {
    if (!checkIsStandalone()) {
      setIsModalOpen(true);
    }
  }, []);

  const closeInstallModal = useCallback((permanent = false) => {
    setIsModalOpen(false);
    try {
      const duration = permanent ? PERMANENT_DISMISS_MS : SNOOZE_MS;
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now() + duration));
    } catch {
      // Ignore storage errors in private browsing
    }
  }, []);

  const triggerNativeInstall = useCallback(async () => {
    if (!deferredPrompt) return "unavailable";
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
        setIsModalOpen(false);
      }
      return choice.outcome;
    } catch {
      return "unavailable";
    }
  }, [deferredPrompt]);

  const installOrShowInstructions = useCallback(async () => {
    if (checkIsStandalone()) return;
    if (deferredPrompt) {
      const outcome = await triggerNativeInstall();
      if (outcome === "accepted") return;
      if (outcome === "dismissed") return;
    }
    setIsModalOpen(true);
  }, [deferredPrompt, triggerNativeInstall]);

  const value = useMemo<PwaInstallContextValue>(
    () => ({
      isInstalled,
      isModalOpen,
      canNativeInstall: Boolean(deferredPrompt),
      os,
      browser,
      openInstallModal,
      closeInstallModal,
      triggerNativeInstall,
      installOrShowInstructions,
    }),
    [
      isInstalled,
      isModalOpen,
      deferredPrompt,
      os,
      browser,
      openInstallModal,
      closeInstallModal,
      triggerNativeInstall,
      installOrShowInstructions,
    ]
  );

  return <PwaInstallContext.Provider value={value}>{children}</PwaInstallContext.Provider>;
};

export function usePwaInstall(): PwaInstallContextValue {
  const ctx = useContext(PwaInstallContext);
  if (!ctx) {
    throw new Error("usePwaInstall must be used within a PwaInstallProvider");
  }
  return ctx;
}

