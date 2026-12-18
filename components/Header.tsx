"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ticket } from "lucide-react";
import LocationSelector from "@/components/LocationSelector";
import MobileMenu from "@/components/MobileMenu";
import type { LocationOption } from "@/lib/locations";

interface HeaderProps {
  userEmail: string | null;
  locations: LocationOption[];
  selectedLocationId: string | null;
}

export default function Header({
  userEmail,
  locations,
  selectedLocationId,
}: HeaderProps) {
  const pathname = usePathname();
  const isAdmin =
    pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-background/80 backdrop-blur-xl">
      <div
        className={`mx-auto flex max-w-7xl items-center gap-x-2 gap-y-2 px-3 sm:h-16 sm:gap-4 sm:px-6 lg:px-8 ${
          isAdmin ? "h-16" : "flex-wrap py-2 sm:flex-nowrap sm:py-0"
        }`}
      >
        <Link
          href="/"
          aria-label="SpotTicket home"
          className="flex shrink-0 items-center gap-2"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent text-black shadow-glow sm:h-9 sm:w-9">
            <Ticket className="h-[18px] w-[18px] sm:h-5 sm:w-5" strokeWidth={2.5} />
          </span>
          <span className="truncate text-[15px] font-bold tracking-tight sm:text-xl">
            <span className="text-white">Spot</span>
            <span className="text-accent">Ticket</span>
          </span>
        </Link>

        <div className="order-3 w-full min-w-0 sm:order-none sm:w-auto sm:flex-1">
          <LocationSelector
            locations={locations}
            selectedLocationId={selectedLocationId}
          />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:ml-0 sm:gap-3">
          {userEmail ? (
            <Link
              href="/profile"
              title={userEmail}
              aria-label={`Profile for ${userEmail}`}
              className="flex min-w-0 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] py-1 pl-1 pr-2 transition-colors hover:border-accent/30 hover:bg-accent/10 sm:pr-2.5"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold uppercase text-black">
                {userEmail.charAt(0)}
              </span>
              <span
                className={`max-w-[100px] truncate text-[11px] font-medium text-zinc-300 sm:max-w-[160px] ${
                  isAdmin ? "hidden min-[360px]:inline" : "hidden sm:inline"
                }`}
              >
                {userEmail}
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="cta-primary hidden rounded-full bg-accent px-3.5 py-2 text-xs font-semibold text-black transition-colors hover:bg-amber-400 min-[430px]:block"
            >
              Sign in
            </Link>
          )}
          <MobileMenu userEmail={userEmail} />
        </div>
      </div>
    </header>
  );
}
