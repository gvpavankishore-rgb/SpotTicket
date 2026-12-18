"use client";

import { useEffect, useState } from "react";
import { Bell, Check, Globe, Info, Moon, Trash2 } from "lucide-react";

type Language = "en" | "te";

const LANGUAGE_KEY = "spotticket:settings:language";
const NOTIFICATIONS_KEY = "spotticket:settings:notifications";

const languages: { value: Language; label: string; nativeLabel: string }[] = [
  { value: "en", label: "English", nativeLabel: "English" },
  { value: "te", label: "Telugu", nativeLabel: "తెలుగు" },
];

export default function SettingsPanel() {
  const [language, setLanguage] = useState<Language>("en");
  const [notifications, setNotifications] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const storedLanguage = window.localStorage.getItem(LANGUAGE_KEY);
      if (storedLanguage === "en" || storedLanguage === "te") {
        setLanguage(storedLanguage);
      }
      const storedNotifications = window.localStorage.getItem(NOTIFICATIONS_KEY);
      if (storedNotifications === "false") {
        setNotifications(false);
      }
    } catch {
      void 0;
    }
  }, []);

  function updateLanguage(value: Language) {
    setLanguage(value);
    try {
      window.localStorage.setItem(LANGUAGE_KEY, value);
      setNotice("Language preference saved on this device.");
    } catch {
      setNotice("Could not save your language preference.");
    }
  }

  function toggleNotifications() {
    const next = !notifications;
    setNotifications(next);
    try {
      window.localStorage.setItem(NOTIFICATIONS_KEY, String(next));
      setNotice(next ? "Notifications turned on." : "Notifications turned off.");
    } catch {
      setNotice("Could not save your notification preference.");
    }
  }

  function clearLocalData() {
    try {
      const sessionKeys: string[] = [];
      for (let i = 0; i < window.sessionStorage.length; i += 1) {
        const key = window.sessionStorage.key(i);
        if (key?.startsWith("spotticket:")) sessionKeys.push(key);
      }
      const localKeys: string[] = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (key?.startsWith("spotticket:")) localKeys.push(key);
      }

      sessionKeys.forEach((key) => window.sessionStorage.removeItem(key));
      localKeys.forEach((key) => window.localStorage.removeItem(key));
      setLanguage("en");
      setNotifications(true);
      setNotice("Local data cleared. You are still signed in.");
    } catch {
      setNotice("Could not clear local data.");
    }
  }

  return (
    <div className="mt-6 space-y-4">
      <section className="rounded-2xl border border-white/[0.06] bg-surface p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
            <Globe className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-white">App language</h2>
            <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500">
              Choose your preferred language. Translation support can be added later.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {languages.map((option) => {
            const active = language === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => updateLanguage(option.value)}
                aria-pressed={active}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-3 text-left text-xs font-semibold transition-colors ${
                  active
                    ? "border-accent/40 bg-accent/10 text-accent"
                    : "border-white/[0.06] bg-white/[0.02] text-zinc-300 hover:border-accent/30 hover:text-white"
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate">{option.label}</span>
                  <span className="mt-0.5 block truncate text-[10px] font-normal text-zinc-500">
                    {option.nativeLabel}
                  </span>
                </span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.06] bg-surface p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
            <Bell className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-white">Notifications</h2>
            <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500">
              Show booking reminders and offer alerts on this device.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={notifications}
            aria-label="Notifications"
            onClick={toggleNotifications}
            className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
              notifications
                ? "border-accent/40 bg-accent"
                : "border-white/[0.08] bg-white/[0.08]"
            }`}
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                notifications ? "translate-x-[22px]" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.06] bg-surface p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
            <Moon className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-white">Theme</h2>
            <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500">
              SpotTicket currently uses the dark theme.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 text-[10px] font-semibold text-accent">
            <Check className="h-3 w-3" />
            Dark
          </span>
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.06] bg-surface p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-300">
            <Trash2 className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-white">Clear local data</h2>
            <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500">
              Removes saved seat selections and app preferences from this browser.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={clearLocalData}
          className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/15"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear seat selection cache
        </button>
      </section>

      <section className="rounded-2xl border border-white/[0.06] bg-surface p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
            <Info className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-white">About SpotTicket</h2>
            <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500">
              Book movie tickets, pick seats, and manage your bookings in one place.
            </p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px]">
          <span className="text-zinc-500">Version</span>
          <span className="font-semibold text-zinc-300">0.1.0</span>
        </div>
      </section>

      {notice && (
        <p
          role="status"
          className="rounded-xl border border-accent/20 bg-accent/[0.06] px-3 py-2.5 text-center text-[11px] font-medium text-accent"
        >
          {notice}
        </p>
      )}
    </div>
  );
}
