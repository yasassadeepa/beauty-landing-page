import { useEffect, useState } from "react";
import { usePwaInstall } from "../../context/PwaInstallContext";

const OS_TABS = [
  { id: "ios", label: "iOS" },
  { id: "android", label: "Android" },
  { id: "windows", label: "Windows" },
  { id: "macos", label: "macOS" },
  { id: "linux", label: "Linux" },
];

function getInstructions(os, browser) {
  switch (os) {
    case "ios":
      return {
        headline: "Install on iPhone or iPad",
        note:
          browser !== "safari"
            ? "Tip: For the smoothest install on iOS, open this store in Safari (or use the Share menu in iOS 16.4+)."
            : undefined,
        steps: [
          {
            title: "Tap the Share button",
            detail: "Tap the Share icon (square with an upward arrow) in the Safari toolbar.",
          },
          {
            title: "Choose \"Add to Home Screen\"",
            detail: "Scroll down the share sheet and tap \"Add to Home Screen\".",
          },
          {
            title: "Tap \"Add\" to finish",
            detail: "AARYAN Ayurveda will appear on your Home Screen as a full-screen shopping app.",
          },
        ],
      };
    case "android":
      return {
        headline: "Install on Android",
        note:
          browser === "firefox"
            ? "In Firefox for Android, tap the 3-dot menu and choose \"Install\"."
            : undefined,
        steps: [
          {
            title: "Open your browser menu",
            detail: "Tap the 3-dot menu (⋮) in the top-right corner of Chrome, Edge, or Samsung Internet.",
          },
          {
            title: "Tap \"Install app\" or \"Add to Home screen\"",
            detail: "Select the install option from the menu.",
          },
          {
            title: "Confirm installation",
            detail: "Tap \"Install\" to add AARYAN Ayurveda to your app drawer and home screen.",
          },
        ],
      };
    case "macos":
      return {
        headline: "Install on macOS",
        note:
          browser === "safari"
            ? "You are using Safari — use File → Add to Dock in the macOS menu bar."
            : "Works in Safari (macOS Sonoma+), Google Chrome, Microsoft Edge, and Brave.",
        steps:
          browser === "safari"
            ? [
                {
                  title: "Open the File menu or Share button",
                  detail: "Click \"File\" in the top macOS menu bar (or the Share icon in Safari's toolbar).",
                },
                {
                  title: "Click \"Add to Dock...\"",
                  detail: "Choose \"Add to Dock...\" from the menu.",
                },
                {
                  title: "Confirm \"Add\"",
                  detail: "AARYAN Ayurveda will be added to your macOS Dock as a standalone app.",
                },
              ]
            : [
                {
                  title: "Click the Install icon in the address bar",
                  detail: "Look for the install icon on the right side of the Chrome or Edge address bar.",
                },
                {
                  title: "Or use the browser menu",
                  detail: "Click ⋮ → \"Cast, save, and share\" → \"Install AARYAN Ayurveda\".",
                },
                {
                  title: "Launch from Dock or Spotlight",
                  detail: "Once installed, the store opens in its own dedicated window.",
                },
              ],
      };
    case "linux":
      return {
        headline: "Install on Linux / ChromeOS",
        note:
          browser === "firefox"
            ? "Firefox desktop doesn't natively support PWAs. Open this URL in Chrome, Chromium, Edge, or Brave to install."
            : undefined,
        steps: [
          {
            title: "Click the Install icon in the address bar",
            detail: "In Chrome, Chromium, Edge, or Brave, click the install icon on the right side of the URL bar.",
          },
          {
            title: "Or open the browser menu (⋮)",
            detail: "Go to \"Cast, save, and share\" → \"Install AARYAN Ayurveda\".",
          },
          {
            title: "Confirm \"Install\"",
            detail: "AARYAN Ayurveda will be added to your desktop application launcher.",
          },
        ],
      };
    case "windows":
    default:
      return {
        headline: "Install on Windows",
        note:
          browser === "firefox"
            ? "Firefox desktop doesn't natively support PWAs. Open this URL in Microsoft Edge or Google Chrome to install."
            : undefined,
        steps: [
          {
            title: "Click the Install icon in the address bar",
            detail: "In Chrome or Edge, look for the install icon on the right side of the address bar.",
          },
          {
            title: "Or open the browser menu (⋮ / ⋯)",
            detail: "Select \"Apps\" → \"Install this site as an app\" (Edge) or \"Cast, save, and share\" → \"Install\" (Chrome).",
          },
          {
            title: "Pin to Taskbar or Start Menu",
            detail: "Click \"Install\" to launch AARYAN Ayurveda in its own standalone window.",
          },
        ],
      };
  }
}

export default function PwaInstallModal() {
  const {
    isInstalled,
    isModalOpen,
    canNativeInstall,
    os,
    browser,
    closeInstallModal,
    triggerNativeInstall,
  } = usePwaInstall();

  const [selectedOs, setSelectedOs] = useState(os);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    setSelectedOs(os);
  }, [os, isModalOpen]);

  if (isInstalled || !isModalOpen) return null;

  const instructions = getInstructions(selectedOs, browser);

  const handleNativeInstall = async () => {
    setInstalling(true);
    await triggerNativeInstall();
    setInstalling(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#161210]/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kiyona-pwa-title"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#B88616]/35 bg-[#FAF6EE] text-[#161210] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 bg-gradient-to-r from-[#4A0E12] via-[#3A0B0E] to-[#2A0709] px-6 py-5 text-[#FAF6EE]">
          <div className="flex items-center gap-3.5">
            <img
              src="/icons/icon-192.png"
              alt="AARYAN Ayurveda"
              className="h-12 w-12 shrink-0 rounded-xl border border-[#D8B152]/40 shadow-md"
            />
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D8B152]">
                AARYAN Ayurveda App
              </div>
              <h2
                id="kiyona-pwa-title"
                className="mt-0.5 font-['Cormorant_Garamond',serif] text-2xl font-semibold leading-tight"
              >
                Install Our Store App
              </h2>
              <p className="mt-0.5 text-xs text-[#FAF6EE]/80">
                Quick access to Ayurvedic rituals, orders &amp; rewards
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => closeInstallModal(false)}
            aria-label="Close install popup"
            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border border-white/20 bg-white/10 text-sm text-[#FAF6EE] transition hover:bg-white/20"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-6">
          {canNativeInstall && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#B88616]/35 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
              <div>
                <div className="text-xs font-bold text-[#4A0E12]">
                  One-Click Install Ready
                </div>
                <div className="text-[11px] text-[#6C6257]">
                  Install AARYAN Ayurveda directly to your device.
                </div>
              </div>
              <button
                type="button"
                onClick={handleNativeInstall}
                disabled={installing}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#4A0E12] px-4 py-2 text-xs font-semibold text-[#FAF6EE] transition hover:bg-[#34090C] disabled:opacity-60"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                {installing ? "Installing..." : "Install App Now"}
              </button>
            </div>
          )}

          {/* OS Selector */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6C6257]">
                Instructions by OS
              </span>
              <span className="text-[11px] text-[#6C6257]">
                Detected:{" "}
                <strong className="text-[#161210]">
                  {OS_TABS.find((t) => t.id === os)?.label}
                </strong>
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1 rounded-xl border border-[#B88616]/25 bg-[#F2ECE1] p-1">
              {OS_TABS.map((tab) => {
                const active = selectedOs === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedOs(tab.id)}
                    className={`cursor-pointer rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                      active
                        ? "bg-white text-[#4A0E12] shadow-xs"
                        : "text-[#6C6257] hover:text-[#161210]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-3 rounded-2xl border border-[#B88616]/25 bg-white p-4">
            <h3 className="text-xs font-bold text-[#161210]">{instructions.headline}</h3>
            <ol className="space-y-2.5">
              {instructions.steps.map((step, idx) => (
                <li key={step.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#4A0E12] text-[11px] font-bold text-[#FAF6EE]">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#161210]">{step.title}</div>
                    <div className="text-[11px] leading-relaxed text-[#6C6257]">{step.detail}</div>
                  </div>
                </li>
              ))}
            </ol>
            {instructions.note && (
              <div className="rounded-xl border border-[#B88616]/30 bg-[#FAF6EE] px-3 py-2 text-[11px] text-[#4A0E12]">
                {instructions.note}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-[#B88616]/20 pt-3">
            <button
              type="button"
              onClick={() => closeInstallModal(true)}
              className="cursor-pointer border-0 bg-transparent p-0 text-xs text-[#6C6257] transition hover:text-[#161210]"
            >
              Don&apos;t show again
            </button>
            <button
              type="button"
              onClick={() => closeInstallModal(false)}
              className="cursor-pointer rounded-full border border-[#B88616]/35 bg-white px-4 py-1.5 text-xs font-semibold text-[#161210] transition hover:bg-[#F2ECE1]"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

