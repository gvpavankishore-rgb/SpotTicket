"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Hand, X } from "lucide-react";
import { formatPrice } from "@/lib/format";
import {
  AISLE_AFTER_SEATS,
  SEAT_CATEGORIES,
  SEAT_NUMBERS,
  getCategoryPrice,
  getSecondPriceDelta,
  isBestSeat,
  seatExists,
} from "@/lib/seats";

interface SeatMapProps {
  basePrice: number;
  secondPriceDelta?: number;
  bookedSeats: Set<string>;
  heldSeats?: Set<string>;
  selectedSeats: Set<string>;
  isProcessing: boolean;
  isLocked?: boolean;
  is3D?: boolean;
  onToggleSeat: (seat: string) => void;
}

const legendItems = [
  { label: "Available", variant: "available" },
  { label: "Selected", variant: "selected" },
  { label: "Held (yours)", variant: "held" },
  { label: "Occupied", variant: "occupied" },
  { label: "Best view", variant: "best" },
] as const;

const seatSize =
  "h-7 w-7 text-[9px] sm:h-8 sm:w-8 sm:text-[9px] lg:h-9 lg:w-9 lg:text-[10px]";

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  scrollLeft: number;
  scrollTop: number;
  started: boolean;
}

const DRAG_THRESHOLD = 6;

function SeatSwatch({
  variant,
  className = "",
}: {
  variant: "available" | "occupied" | "selected" | "best" | "held";
  className?: string;
}) {
  return (
    <span
      className={`relative flex h-4 w-4 shrink-0 items-center justify-center rounded-t-[5px] rounded-b-[2px] border ${
        variant === "selected"
          ? "border-amber-200 bg-gradient-to-b from-amber-200 to-accent shadow-[0_0_8px_rgba(245,158,11,0.45)]"
          : variant === "held"
            ? "border-sky-300/60 bg-sky-500/20 shadow-[0_0_8px_rgba(56,189,248,0.25)]"
            : variant === "occupied"
              ? "border-white/[0.04] bg-white/[0.03] text-zinc-700"
              : variant === "best"
                ? "border-accent/45 bg-[#1a1710]"
                : "border-white/10 bg-[#1f1f22]"
      } ${className}`}
    >
      {variant === "occupied" && <X className="h-2.5 w-2.5" strokeWidth={2.5} />}
      {variant === "held" && <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />}
      {variant === "best" && (
        <span className="h-1 w-1 rounded-full bg-accent shadow-[0_0_5px_rgba(245,158,11,0.9)]" />
      )}
    </span>
  );
}

function RowLabel({ row, side }: { row: string; side: "left" | "right" }) {
  const shared =
    "sticky z-20 flex h-7 w-5 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#121212] text-[9px] font-bold text-zinc-300 shadow-[0_2px_10px_rgba(0,0,0,0.55)] sm:h-8 sm:w-6 sm:text-[10px] lg:h-9";

  return (
    <span
      aria-hidden="true"
      className={`${shared} ${side === "left" ? "left-0" : "right-0"}`}
    >
      {row}
    </span>
  );
}

function Aisle() {
  return (
    <span aria-hidden="true" className="relative w-4 shrink-0 sm:w-6">
      <span className="absolute inset-y-1 left-1/2 w-px -translate-x-1/2 bg-white/[0.05]" />
    </span>
  );
}

export default function SeatMap({
  basePrice,
  secondPriceDelta,
  bookedSeats,
  heldSeats = new Set(),
  selectedSeats,
  isProcessing,
  isLocked = false,
  is3D = false,
  onToggleSeat,
}: SeatMapProps) {
  const delta = secondPriceDelta ?? getSecondPriceDelta(basePrice);
  const base = Math.round(basePrice);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showPanHint, setShowPanHint] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowPanHint(false), 5500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(
    () => () => {
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
    },
    [],
  );

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;

      const element = scrollRef.current;
      if (!element) return;

      dragStateRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        scrollLeft: element.scrollLeft,
        scrollTop: element.scrollTop,
        started: false,
      };
    },
    [],
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const state = dragStateRef.current;
      if (!state || state.pointerId !== event.pointerId) return;

      const deltaX = event.clientX - state.startX;
      const deltaY = event.clientY - state.startY;

      if (!state.started && Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD) return;

      if (!state.started) {
        state.started = true;
        suppressClickRef.current = true;
        setIsDragging(true);
        setShowPanHint(false);
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          return;
        }
      }

      const element = scrollRef.current;
      if (!element) return;

      element.scrollLeft = state.scrollLeft - deltaX;
      element.scrollTop = state.scrollTop - deltaY;
      event.preventDefault();
    },
    [],
  );

  const handlePointerEnd = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const state = dragStateRef.current;
      if (!state || state.pointerId !== event.pointerId) return;

      if (state.started) {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }

        if (suppressTimerRef.current !== null) {
          window.clearTimeout(suppressTimerRef.current);
        }
        suppressTimerRef.current = window.setTimeout(() => {
          suppressClickRef.current = false;
          suppressTimerRef.current = null;
        }, 350);
        setIsDragging(false);
      }

      dragStateRef.current = null;
    },
    [],
  );

  const handleClickCapture = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (!suppressClickRef.current) return;

      event.preventDefault();
      event.stopPropagation();
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
        suppressTimerRef.current = null;
      }
      suppressClickRef.current = false;
    },
    [],
  );

  return (
    <div className={is3D ? "relative" : undefined}>
      {is3D && (
        <div
          className="pointer-events-none absolute inset-x-[8%] top-10 h-40 rounded-full bg-accent/10 blur-3xl"
          aria-hidden="true"
        />
      )}
      <div className="relative">
        <div
          ref={scrollRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onClickCapture={handleClickCapture}
          className={`no-scrollbar relative max-h-[68vh] touch-none overflow-auto overscroll-contain pb-2 select-none [-webkit-overflow-scrolling:touch] lg:max-h-none lg:touch-auto ${
            isDragging ? "cursor-grabbing" : "cursor-grab lg:cursor-auto"
          } ${is3D ? "[perspective:1200px] [perspective-origin:50%_0%] sm:[perspective:1400px]" : ""}`}
        >
          <div
            className={`relative z-10 mx-auto w-max min-w-full px-1 pb-1 ${
              is3D
                ? "origin-top [transform:translateZ(24px)_rotateX(10deg)_scale(0.99)] sm:[transform:translateZ(24px)_rotateX(12deg)_scale(0.985)]"
                : ""
            }`}
            style={is3D ? { transformStyle: "preserve-3d" } : undefined}
          >
            <div className="mb-4 flex flex-wrap items-center justify-center gap-2 px-2">
              {SEAT_CATEGORIES.map((category) => {
                const price = getCategoryPrice(base, category, delta);
                const premium = category.tier === "second";
                return (
                  <span
                    key={category.id}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 ${
                      premium
                        ? "border-accent/25 bg-accent/10 shadow-[0_0_18px_rgba(245,158,11,0.08)]"
                        : "border-white/[0.08] bg-white/[0.03]"
                    }`}
                  >
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${
                        premium ? "text-accent" : "text-zinc-400"
                      }`}
                    >
                      {category.name}
                    </span>
                    <span className={`text-xs font-bold ${premium ? "text-accent" : "text-white"}`}>
                      {formatPrice(price)}
                    </span>
                  </span>
                );
              })}
            </div>

            {SEAT_CATEGORIES.map((category) => {
              const categoryPrice = getCategoryPrice(basePrice, category, delta);
              const availableCount = category.rows.reduce((count, row) => {
                return (
                  count +
                  SEAT_NUMBERS.filter((seatNumber) => {
                    const seatId = `${row}${seatNumber}`;
                    return (
                      seatExists(seatId) &&
                      !bookedSeats.has(seatId) &&
                      !selectedSeats.has(seatId) &&
                      !heldSeats.has(seatId)
                    );
                  }).length
                );
              }, 0);

              return (
                <div key={category.id} className="mt-5 first:mt-0" aria-label={`${category.name} seating`}>
                  <div className="flex items-center gap-2 px-2">
                    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />
                    <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1">
                      <span className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${category.tier === "second" ? "text-accent" : "text-zinc-300"}`}>
                        {category.name}
                      </span>
                      <span className="h-2.5 w-px bg-white/10" />
                      <span className={`text-[11px] font-bold ${category.tier === "second" ? "text-accent" : "text-white"}`}>
                        {formatPrice(categoryPrice)}
                      </span>
                      <span className="hidden text-[9px] text-zinc-500 min-[390px]:inline">{availableCount} left</span>
                    </span>
                    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
                  </div>

                  <div className="mt-3 space-y-[6px] sm:space-y-[7px]">
                    {category.rows.map((row) => (
                      <div key={row} className="flex items-center justify-center gap-1.5 sm:gap-2">
                        <RowLabel row={row} side="left" />
                        <div className="flex items-center gap-[3px] sm:gap-1.5">
                          {SEAT_NUMBERS.map((seatNumber) => {
                            const seatId = `${row}${seatNumber}`;
                            const exists = seatExists(seatId);
                            const isBooked = bookedSeats.has(seatId);
                            const isSelected = selectedSeats.has(seatId);
                            const isHeld = !isBooked && heldSeats.has(seatId);
                            const isBest = exists && !isBooked && !isSelected && !isHeld && isBestSeat(seatId);
                            const showAisle = AISLE_AFTER_SEATS.has(seatNumber);

                            if (!exists) {
                              return (
                                <Fragment key={seatId}>
                                  <span aria-hidden="true" className={`${seatSize} shrink-0 rounded-t-[7px] rounded-b-[3px] border border-dashed border-white/[0.04]`} />
                                  {showAisle && <Aisle />}
                                </Fragment>
                              );
                            }

                            return (
                              <Fragment key={seatId}>
                                <button
                                  type="button"
                                  onClick={() => onToggleSeat(seatId)}
                                  disabled={isBooked || isProcessing || isLocked}
                                  aria-pressed={isSelected}
                                  aria-label={`Seat ${seatId}, ${category.name}, ${formatPrice(categoryPrice)}${isBooked ? ", occupied" : isHeld && isSelected ? ", held by you and selected" : isHeld ? ", held by you" : isLocked ? ", bookings closed" : isSelected ? ", selected" : isBest ? ", best view" : ", available"}`}
                                  title={isLocked ? "Bookings are closed for this show" : isBooked ? `Seat ${seatId} is already booked` : isHeld ? `Seat ${seatId} is held for you` : `Seat ${seatId} - ${category.name} - ${formatPrice(categoryPrice)}`}
                                  className={`seat-map-button relative flex ${seatSize} shrink-0 touch-manipulation select-none items-center justify-center rounded-t-[7px] rounded-b-[3px] border font-semibold transition-[transform,background-color,border-color,box-shadow,color] duration-200 ease-out will-change-transform ${is3D ? "pointer-events-auto" : ""} ${
                                    isBooked
                                      ? "cursor-not-allowed border-white/[0.04] bg-white/[0.03] text-zinc-700"
                                      : isSelected
                                        ? "seat-button--selected z-10 border-amber-100 bg-gradient-to-b from-amber-100 via-amber-300 to-accent text-black shadow-[0_0_0_1px_rgba(251,191,36,0.85),0_10px_24px_rgba(245,158,11,0.45),0_0_26px_rgba(245,158,11,0.35)]"
                                        : isHeld
                                          ? "z-[5] border-sky-300/60 bg-sky-500/15 text-sky-200 shadow-[0_0_0_1px_rgba(56,189,248,0.2),0_0_16px_rgba(56,189,248,0.12)] hover:-translate-y-0.5 hover:scale-[1.04] hover:bg-sky-500/20"
                                          : isBest
                                            ? "border-accent/40 bg-[#19160f] text-amber-200/90 hover:-translate-y-0.5 hover:scale-[1.06] hover:border-accent hover:bg-[#262013] hover:shadow-[0_0_14px_rgba(245,158,11,0.18)] active:scale-95"
                                            : "border-white/10 bg-[#1b1b1e] text-zinc-400 hover:-translate-y-0.5 hover:scale-[1.06] hover:border-accent/50 hover:bg-[#2a2a2f] hover:text-white active:scale-95"
                                  } ${isLocked && !isBooked ? "cursor-not-allowed opacity-50 hover:translate-y-0 hover:scale-100" : isProcessing && !isBooked ? "disabled:cursor-wait" : ""}`}
                                >
                                  {isBooked ? <X className="h-2.5 w-2.5 sm:h-3 sm:w-3" strokeWidth={2.5} /> : seatNumber}
                                  {isHeld && (
                                    <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-sky-300 shadow-[0_0_6px_rgba(56,189,248,0.9)]" />
                                  )}
                                  {isBest && !isSelected && (
                                    <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_6px_rgba(245,158,11,0.9)]" />
                                  )}
                                </button>
                                {showAisle && <Aisle />}
                              </Fragment>
                            );
                          })}
                        </div>
                        <RowLabel row={row} side="right" />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="mx-auto mt-8 w-full max-w-[620px] px-6 pb-1">
              <div
                className={`mx-auto w-[88%] rounded-[100%] bg-gradient-to-r from-transparent via-accent/80 to-transparent ${
                  is3D ? "h-1.5 shadow-[0_0_40px_rgba(245,158,11,0.5)]" : "h-1 shadow-[0_0_28px_rgba(245,158,11,0.32)]"
                }`}
              />
              <p className="mt-2 text-center text-[9px] font-semibold uppercase tracking-[0.38em] text-accent/70">
                {is3D ? "3D screen this way" : "Screen this way"}
              </p>
            </div>
          </div>
        </div>

        {showPanHint && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 z-30 -translate-x-1/2 lg:hidden">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/80 px-3 py-1.5 text-[10px] font-semibold text-zinc-200 shadow-lg backdrop-blur-sm">
              <Hand className="h-3.5 w-3.5 text-accent" />
              Drag to move seat map
            </span>
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-white/[0.06] pt-4 text-[10px] text-zinc-400 sm:text-[11px]">
        {legendItems.map((item) => (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            <SeatSwatch variant={item.variant} />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
