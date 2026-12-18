export const MAX_SEATS_PER_BOOKING = 10;
export const SEATS_PER_ROW = 25;

export const SEAT_ROWS = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "V",
] as const;

export const SEAT_CATEGORIES = [
  {
    id: "premium",
    name: "Premium",
    rows: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"],
    tier: "second" as const,
    description: "Best view, rear & centre",
  },
  {
    id: "normal",
    name: "Normal",
    rows: ["M", "N", "O", "P", "Q", "R", "S", "T", "U", "V"],
    tier: "base" as const,
    description: "Great value, front rows",
  },
] as const;

export type SeatCategory = (typeof SEAT_CATEGORIES)[number];

export const SEAT_NUMBERS = Array.from(
  { length: SEATS_PER_ROW },
  (_, index) => index + 1,
);

// Column positions that are followed by a walkway gap, splitting each row
// into left (1-8), centre (9-17) and right (18-25) blocks.
export const AISLE_AFTER_SEATS: ReadonlySet<number> = new Set([8, 17]);

// Seats that don't physically exist (structural columns / entrances) and are
// rendered as empty gaps to give the hall a natural, organic shape.
export const MISSING_SEATS: ReadonlySet<string> = new Set([
  "A1",
  "A25",
  "B25",
  "U1",
  "V1",
  "V25",
]);

export const TOTAL_SEATS =
  SEAT_ROWS.length * SEATS_PER_ROW - MISSING_SEATS.size;

export function seatExists(seat: string) {
  return !MISSING_SEATS.has(seat.trim().toUpperCase());
}

const seatPattern = /^[A-V](?:[1-9]|1\d|2[0-5])$/;
const bestSeatRows = new Set(["K", "L", "M"]);

export function getSecondPriceDelta(basePrice: number) {
  return Math.round(basePrice) >= 100 ? 22 : 20;
}

export function getSecondPrice(basePrice: number, delta = getSecondPriceDelta(basePrice)) {
  return Math.round(basePrice) + delta;
}

export function getSeatCategory(seat: string): SeatCategory {
  const row = seat.trim().charAt(0).toUpperCase();

  return (
    SEAT_CATEGORIES.find((category) =>
      (category.rows as readonly string[]).includes(row),
    ) ?? SEAT_CATEGORIES[SEAT_CATEGORIES.length - 1]
  );
}

export function getCategoryPrice(
  basePrice: number,
  category: SeatCategory,
  delta = getSecondPriceDelta(basePrice),
) {
  return category.tier === "second"
    ? getSecondPrice(basePrice, delta)
    : Math.round(basePrice);
}

export function getSeatPrice(
  basePrice: number,
  seat: string,
  delta = getSecondPriceDelta(basePrice),
) {
  return getCategoryPrice(basePrice, getSeatCategory(seat), delta);
}

export function calculateSeatTotal(
  basePrice: number,
  seats: string[],
  delta = getSecondPriceDelta(basePrice),
) {
  return seats.reduce(
    (total, seat) => total + getSeatPrice(basePrice, seat, delta),
    0,
  );
}

export function isBestSeat(seat: string) {
  const match = /^([A-Z])(\d+)$/.exec(seat.trim().toUpperCase());

  if (!match) {
    return false;
  }

  const seatNumber = Number(match[2]);

  return (
    bestSeatRows.has(match[1]) &&
    seatNumber >= 9 &&
    seatNumber <= 17
  );
}

export function normalizeSeatIds(value: unknown) {
  if (
    !Array.isArray(value) ||
    value.length === 0 ||
    value.length > MAX_SEATS_PER_BOOKING
  ) {
    return null;
  }

  const seats: string[] = [];

  for (const item of value) {
    if (typeof item !== "string") {
      return null;
    }

    const seat = item.trim().toUpperCase();

    if (!seatPattern.test(seat)) {
      return null;
    }

    seats.push(seat);
  }

  const uniqueSeats = Array.from(new Set(seats));

  if (uniqueSeats.length !== seats.length) {
    return null;
  }

  return uniqueSeats.sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true }),
  );
}
