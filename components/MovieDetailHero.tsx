"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Film,
  Languages,
  Play,
  Ticket,
  Volume2,
  VolumeX,
} from "lucide-react";
import TrailerModal, { getEmbedUrl, isVideoFile } from "@/components/TrailerModal";

interface MovieDetailHeroProps {
  title: string;
  language: string;
  genre: string;
  duration: string;
  description: string | null;
  posterUrl: string | null;
  trailerUrl: string | null;
  releaseDateLabel: string;
  availabilityLabel: string;
  is3D: boolean;
}

export default function MovieDetailHero({
  title,
  language,
  genre,
  duration,
  description,
  posterUrl,
  trailerUrl,
  releaseDateLabel,
  availabilityLabel,
  is3D,
}: MovieDetailHeroProps) {
  const [muted, setMuted] = useState(true);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const mediaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const trailer = trailerUrl?.trim() ?? "";
  const hasTrailer = Boolean(trailer);
  const isFileTrailer = hasTrailer && isVideoFile(trailer);
  const embedUrl = useMemo(
    () => (hasTrailer && !isFileTrailer ? getEmbedUrl(trailer, { muted, loop: true }) : ""),
    [hasTrailer, isFileTrailer, muted, trailer],
  );

  useEffect(() => {
    const element = mediaRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.35 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isFileTrailer) return;

    video.muted = muted;
    if (isInView && !trailerOpen) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isFileTrailer, isInView, muted, trailerOpen]);

  const genres = useMemo(
    () =>
      genre
        .split(/[|,]/)
        .map((value) => value.trim())
        .filter(Boolean),
    [genre],
  );

  const fullDescription =
    description?.trim() || "More details about this movie are coming soon.";
  const canExpand = fullDescription.length > 220;
  const visibleDescription =
    canExpand && !descriptionExpanded
      ? `${fullDescription.slice(0, 220).trimEnd()}…`
      : fullDescription;

  const showTrailer = hasTrailer && isInView && !trailerOpen;

  return (
    <>
      <section className="animate-trailer-reveal">
        <Link
          href="/movies"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition-colors hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All movies
        </Link>

        <div className="mt-4 overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0d0d0e] shadow-[0_20px_60px_-35px_rgba(0,0,0,0.95)]">
          <div className="grid gap-0 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
            <div className="border-b border-white/[0.06] bg-[#0a0a0a] p-4 sm:p-5 lg:border-b-0 lg:border-r">
              <div
                ref={mediaRef}
                className="relative mx-auto aspect-[2/3] w-full max-w-[360px] overflow-hidden rounded-2xl border border-white/[0.08] bg-black shadow-[0_18px_50px_-28px_rgba(0,0,0,0.95)]"
              >
                {hasTrailer ? (
                  isFileTrailer ? (
                    <video
                      ref={videoRef}
                      src={trailer}
                      autoPlay
                      loop
                      muted={muted}
                      playsInline
                      preload="metadata"
                      poster={posterUrl ?? undefined}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : showTrailer ? (
                    <iframe
                      key={embedUrl}
                      src={embedUrl}
                      title={`${title} trailer preview`}
                      allow="autoplay; encrypted-media; picture-in-picture"
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  ) : posterUrl ? (
                    <Image
                      src={posterUrl}
                      alt={`${title} poster`}
                      fill
                      priority
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1c1709] via-[#121212] to-black">
                      <Film className="h-16 w-16 text-accent/40" strokeWidth={1.25} />
                    </div>
                  )
                ) : posterUrl ? (
                  <Image
                    src={posterUrl}
                    alt={`${title} poster`}
                    fill
                    priority
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1c1709] via-[#121212] to-black">
                    <Film className="h-16 w-16 text-accent/40" strokeWidth={1.25} />
                  </div>
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                {hasTrailer && (
                  <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setTrailerOpen(true)}
                      className="cta-primary inline-flex items-center gap-2 rounded-full bg-accent px-3.5 py-2 text-[11px] font-bold text-black shadow-[0_12px_30px_-12px_rgba(245,158,11,0.8)] transition-colors hover:bg-amber-400 sm:text-xs"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Watch full trailer
                    </button>

                    <button
                      type="button"
                      onClick={() => setMuted((current) => !current)}
                      aria-label={muted ? "Unmute trailer" : "Mute trailer"}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-2 text-[11px] font-semibold text-white backdrop-blur-md transition-colors hover:border-accent/40 hover:text-accent"
                    >
                      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      {muted ? "Unmute" : "Mute"}
                    </button>
                  </div>
                )}

                {!hasTrailer && (
                  <div className="absolute bottom-3 left-3 z-10">
                    <span className="rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-300 backdrop-blur-sm">
                      Trailer coming soon
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="px-4 pb-7 pt-6 sm:px-6 sm:pt-7 lg:px-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-[11px] font-semibold text-accent">
                  <Ticket className="h-3.5 w-3.5" />
                  {availabilityLabel}
                </span>
                {is3D && (
                  <span className="inline-flex items-center rounded-full border border-accent/40 bg-accent px-3 py-1 text-[10px] font-bold text-black">
                    3D
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                {title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-400 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 text-accent" />
                  {releaseDateLabel}
                </span>
                <span className="h-1 w-1 rounded-full bg-zinc-700" />
                <span className="inline-flex items-center gap-1.5">
                  <Languages className="h-4 w-4 text-accent" />
                  {language}
                </span>
                <span className="h-1 w-1 rounded-full bg-zinc-700" />
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-accent" />
                  {duration}
                </span>
              </div>

              {genres.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {genres.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[11px] font-medium text-zinc-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-5 max-w-3xl">
                <p
                  className={`whitespace-pre-line text-sm leading-relaxed text-zinc-300 sm:text-base ${
                    canExpand && !descriptionExpanded ? "max-h-[4.6rem] overflow-hidden" : ""
                  }`}
                >
                  {visibleDescription}
                </p>
                {canExpand && (
                  <button
                    type="button"
                    onClick={() => setDescriptionExpanded((current) => !current)}
                    className="mt-2 text-xs font-semibold text-accent transition-colors hover:text-amber-300"
                  >
                    {descriptionExpanded ? "View less" : "View more"}
                  </button>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#showtimes"
                  className="cta-primary inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-bold text-black transition-colors hover:bg-amber-400"
                >
                  <Ticket className="h-4 w-4" />
                  Book tickets
                </a>
                <span className="text-[11px] text-zinc-500">
                  Pick a date and showtime below
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {trailerOpen && hasTrailer && (
        <TrailerModal
          url={trailer}
          title={title}
          onClose={() => setTrailerOpen(false)}
        />
      )}
    </>
  );
}
