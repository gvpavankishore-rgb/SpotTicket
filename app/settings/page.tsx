import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SettingsPanel from "@/components/SettingsPanel";

export const metadata = {
  title: "Settings | SpotTicket",
};

export default function SettingsPage() {
  return (
    <div className="animate-page-enter">
      <Link
        href="/profile"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to profile
      </Link>

      <div className="mt-4">
        <div className="flex items-center gap-2">
          <span className="h-px w-5 bg-accent" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Preferences
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 max-w-lg text-sm text-zinc-400">
          Personalize how SpotTicket works on this device.
        </p>
      </div>

      <SettingsPanel />
    </div>
  );
}
