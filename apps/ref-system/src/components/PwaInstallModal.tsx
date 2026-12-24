import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  Laptop,
  Monitor,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { OsFamily, usePwaInstall } from "../context/PwaInstallContext";
import { Button } from "./ui/button";
import { cn } from "../lib/utils";

interface OsTab {
  id: OsFamily;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const OS_TABS: OsTab[] = [
  { id: "ios", label: "iOS", icon: Smartphone },
  { id: "android", label: "Android", icon: Smartphone },
  { id: "windows", label: "Windows", icon: Monitor },
  { id: "macos", label: "macOS", icon: Laptop },
  { id: "linux", label: "Linux", icon: Monitor },
];

interface InstructionStep {
  title: string;
  detail: string;
}

function getInstructions(os: OsFamily, browser: string): {
  headline: string;
  note?: string;
  steps: InstructionStep[];
} {
  switch (os) {
    case "ios":
      return {
        headline: "Install on iPhone or iPad",
        note:
          browser !== "safari"
            ? "Tip: For the smoothest install on iOS, open this page in Safari (or use the Share menu in iOS 16.4+)."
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
            detail: "RefSystem will appear on your Home Screen and launch in full-screen app mode.",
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
            detail: "Tap \"Install\" to add RefSystem to your app drawer and home screen.",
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
                  detail: "RefSystem will be added to your macOS Dock and Applications as a standalone app.",
                },
              ]
            : [
                {
                  title: "Click the Install icon in the address bar",
                  detail: "Look for the monitor/install icon on the right side of the Chrome or Edge address bar.",
                },
                {
                  title: "Or use the browser menu",
                  detail: "Click ⋮ → \"Cast, save, and share\" → \"Install RefSystem\" (or Safari: File → Add to Dock).",
                },
                {
                  title: "Launch from Dock or Spotlight",
                  detail: "Once installed, RefSystem opens in its own dedicated window.",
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
            detail: "Go to \"Cast, save, and share\" → \"Install RefSystem\" (or \"Apps\" → \"Install this site as an app\").",
          },
          {
            title: "Confirm \"Install\"",
            detail: "RefSystem will be added to your desktop application launcher.",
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
            detail: "In Chrome or Edge, look for the install icon (⊕ / computer with arrow) on the right side of the address bar.",
          },
          {
            title: "Or open the browser menu (⋮ / ⋯)",
            detail: "Select \"Apps\" → \"Install this site as an app\" (Edge) or \"Cast, save, and share\" → \"Install\" (Chrome).",
          },
          {
            title: "Pin to Taskbar or Start Menu",
            detail: "Click \"Install\" to launch RefSystem in its own standalone desktop window.",
          },
        ],
      };
  }
}

export const PwaInstallModal: React.FC = () => {
  const {
    isInstalled,
    isModalOpen,
    canNativeInstall,
    os,
    browser,
    closeInstallModal,
    triggerNativeInstall,
  } = usePwaInstall();

  const [selectedOs, setSelectedOs] = useState<OsFamily>(os);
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#17281b] via-[#243f2a] to-[#1a2f1f] px-6 py-5 text-white flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/icons/icon-192.png"
              alt="RefSystem"
              className="w-12 h-12 rounded-xl shadow-md border border-white/15 shrink-0"
            />
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                <Sparkles className="w-3 h-3" />
                Installable Web App
              </div>
              <h2 id="pwa-install-title" className="text-lg font-bold leading-tight mt-0.5">
                Install RefSystem App
              </h2>
              <p className="text-xs text-slate-200/85 mt-0.5">
                Fast full-screen workspace on mobile &amp; desktop
              </p>
            </div>
          </div>

          <button
            onClick={() => closeInstallModal(false)}
            className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close install popup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Native One-Click Install CTA when supported */}
          {canNativeInstall && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-emerald-950">
                    One-click install is ready
                  </div>
                  <div className="text-[11px] text-emerald-800">
                    Your browser supports instant installation without extra steps.
                  </div>
                </div>
              </div>
              <Button
                variant="default"
                size="sm"
                onClick={handleNativeInstall}
                disabled={installing}
                className="shrink-0 bg-[#243f2a] hover:bg-[#1a2f1f]"
              >
                <Download className="w-3.5 h-3.5" />
                {installing ? "Installing..." : "Install App Now"}
              </Button>
            </div>
          )}

          {/* OS Selector Pills */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Instructions by OS
              </span>
              <span className="text-[11px] text-slate-400">
                Detected:{" "}
                <strong className="text-slate-700">
                  {OS_TABS.find((t) => t.id === os)?.label}
                </strong>
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200/80">
              {OS_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = selectedOs === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedOs(tab.id)}
                    className={cn(
                      "flex flex-col sm:flex-row items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer",
                      active
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step-by-Step Instructions */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900">{instructions.headline}</h3>
              {selectedOs === "ios" && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                  <Share className="w-3 h-3" /> Share → <PlusSquare className="w-3 h-3" /> Add
                </span>
              )}
              {selectedOs === "android" && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                  <MoreVertical className="w-3 h-3" /> Menu → Install
                </span>
              )}
            </div>

            <ol className="space-y-2.5">
              {instructions.steps.map((step, idx) => (
                <li key={step.title} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#243f2a] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900">{step.title}</div>
                    <div className="text-[11px] text-slate-600 leading-relaxed">{step.detail}</div>
                  </div>
                </li>
              ))}
            </ol>

            {instructions.note && (
              <div className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                {instructions.note}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
            <button
              type="button"
              onClick={() => closeInstallModal(true)}
              className="text-xs text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              Don&apos;t show again
            </button>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => closeInstallModal(false)}>
                Maybe Later
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
