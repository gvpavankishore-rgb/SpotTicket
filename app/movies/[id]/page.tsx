import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import CatalogError from "@/components/CatalogError";
import MovieCast from "@/components/MovieCast";
import MovieDetailHero from "@/components/MovieDetailHero";
import MovieShowtimes from "@/components/MovieShowtimes";
import {
  getCastForMovie,
  getMovieById,
  getUpcomingShowsForMovie,
} from "@/lib/catalog";
import { formatShowDate, getTodayDateKey } from "@/lib/format";
import { getLocationContext } from "@/lib/locations";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Movie Details | SpotTicket",
};

interface MovieDetailPageProps {
  params: {
    id: string;
  };
}

export default async function MovieDetailPage({
  params,
}: MovieDetailPageProps) {
  const { data: movie, error } = await getMovieById(params.id);

  if (error) {
    return (
      <div className="animate-page-enter">
        <Link
          href="/movies"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition-colors hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All movies
        </Link>
        <div className="mt-4">
          <CatalogError message={error} />
        </div>
      </div>
    );
  }

  if (!movie) {
    notFound();
  }

  const [{ selected }, { data: cast }] = await Promise.all([
    getLocationContext(),
    getCastForMovie(movie.id),
  ]);
  const { data: shows, error: showsError } =
    await getUpcomingShowsForMovie(movie.id, selected?.id);
  const todayKey = getTodayDateKey();
  const nowMs = Date.now();
  const firstShowDate = shows
    .map((show) => show.show_date)
    .filter(Boolean)
    .sort()[0];
  const releaseDateLabel = firstShowDate
    ? formatShowDate(firstShowDate)
    : new Date(movie.created_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
  const availabilityLabel = showsError
    ? "Showtimes unavailable"
    : shows.length > 0
      ? "Now showing"
      : "Coming soon";

  return (
    <div className="animate-page-enter">
      <MovieDetailHero
        title={movie.title}
        language={movie.language}
        genre={movie.genre}
        duration={movie.duration}
        description={movie.description}
        posterUrl={movie.poster_url || null}
        trailerUrl={movie.trailer_url}
        releaseDateLabel={releaseDateLabel}
        availabilityLabel={availabilityLabel}
        is3D={movie.is_3d}
      />

      <MovieCast members={cast} />

      {showsError ? (
        <section className="mt-8">
          <CatalogError message={showsError} />
        </section>
      ) : (
        <MovieShowtimes
          shows={shows}
          todayKey={todayKey}
          nowMs={nowMs}
          locationName={selected?.name ?? null}
        />
      )}
    </div>
  );
}
