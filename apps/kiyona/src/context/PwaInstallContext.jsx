import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const PwaInstallContext = createContext(null);

const DISMISS_STORAGE_KEY = "kiyona_pwa_dismissed_until";
const SNOOZE_MS = 24 * 60 * 60 * 1000;
const PERMANENT_DISMISS_MS = 365 * 24 * 60 * 60 * 1000;
const AUTO_POPUP_DELAY_MS = 3000;

function checkIsStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches ||
    window.matchMedia("(display-mode: minimal-ui)").matches ||
    window.navigator.standalone === true ||
    document.referrer.startsWith("android-app://")
  );
}

function detectPlatform() {
  if (typeof window === "undefined") {
    return { os: "windows", browser: "chromium" };
  }

  const ua = window.navigator.userAgent;
  const platform = window.navigator.platform || "";
  const isIpadOs = platform === "MacIntel" && window.navigator.maxTouchPoints > 1;

  let os = "windows";
  if (/iPad|iPhone|iPod/i.test(ua) || isIpadOs) {
    os = "ios";
  } else if (/Android/i.test(ua)) {
    os = "android";
  } else if (/Mac/i.test(platform) || /Macintosh|Mac OS X/i.test(ua)) {
    os = "macos";
  } else if (/Linux|X11|CrOS/i.test(platform) || /Linux|CrOS/i.test(ua)) {
    os = "linux";
  }

  let browser = "other";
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

export const PwaInstallProvider = ({ children }) => {
  const [isInstalled, setIsInstalled] = useState(() => checkIsStandalone());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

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

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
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
      // Ignore storage errors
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
      if (outcome === "accepted" || outcome === "dismissed") return;
    }
    setIsModalOpen(true);
  }, [deferredPrompt, triggerNativeInstall]);

  const value = useMemo(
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

export function usePwaInstall() {
  const ctx = useContext(PwaInstallContext);
  if (!ctx) {
    throw new Error("usePwaInstall must be used within a PwaInstallProvider");
  }
  return ctx;
}

