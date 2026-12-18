"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MapPin, X } from "lucide-react";
import { LOCATION_COOKIE, LOCATION_CONFIRMED_STORAGE_KEY } from "@/lib/location-cookie";
import type { LocationOption } from "@/lib/locations";

interface LocationPromptProps {
  locations: LocationOption[];
  selectedLocationId: string | null;
}

export default function LocationPrompt({
  locations,
  selectedLocationId,
}: LocationPromptProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const [show, setShow] = useState(false);
  const [pendingId, setPendingId] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isAdmin) {
      setShow(false);
      return;
    }
    if (locations.length === 0) return;
    let confirmedThisSession = false;
    try {
      confirmedThisSession =
        window.sessionStorage.getItem(LOCATION_CONFIRMED_STORAGE_KEY) === "1";
    } catch {
      confirmedThisSession = false;
    }
    if (confirmedThisSession) return;
    setPendingId(selectedLocationId ?? locations[0]?.id ?? "");
    setShow(true);
  }, [isAdmin, locations, selectedLocationId]);

  useEffect(() => {
    if (!show) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") confirmChoice();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function confirmChoice() {
    const id = pendingId || selectedLocationId || locations[0]?.id;
    if (!id) return;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${LOCATION_COOKIE}=${encodeURIComponent(id)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    try {
      window.localStorage.setItem(LOCATION_COOKIE, id);
      window.sessionStorage.setItem(LOCATION_CONFIRMED_STORAGE_KEY, "1");
    } catch {
      void 0;
    }
    setShow(false);
    router.refresh();
  }

  if (!show || isAdmin || locations.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-prompt-title"
        className="animate-page-enter w-full max-w-md rounded-3xl border border-white/[0.08] bg-[#121212] p-5 shadow-2xl shadow-black/70 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-px w-5 bg-accent" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
                Your location
              </span>
            </div>
            <h2 id="location-prompt-title" className="mt-2 text-xl font-bold text-white">
              Choose Location
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Pick a city to see movies and showtimes near you.
            </p>
          </div>
          <button
            type="button"
            onClick={confirmChoice}
            aria-label="Confirm location and continue"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] text-zinc-400 transition-colors hover:border-accent/30 hover:text-accent"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {locations.map((location) => {
            const active = pendingId === location.id;
            return (
              <button
                key={location.id}
                type="button"
                onClick={() => {
                  setPendingId(location.id);
                }}
                className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-left text-sm font-medium transition-colors ${
                  active
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-white/[0.06] bg-white/[0.02] text-zinc-300 hover:border-accent/30 hover:text-white"
                }`}
              >
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="min-w-0 truncate">{location.name}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={confirmChoice}
          disabled={!pendingId}
          className="cta-primary mt-5 flex h-11 w-full items-center justify-center rounded-xl bg-accent text-sm font-semibold text-black transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
