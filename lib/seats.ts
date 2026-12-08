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
    id: "executive",
    name: "Executive",
    rows: ["A", "B", "C", "D", "E", "F"],
    priceMultiplier: 1.5,
    description: "Recliner comfort at the back",
  },
  {
    id: "premium",
    name: "Premium",
    rows: ["G", "H", "I", "J", "K", "L", "M", "N"],
    priceMultiplier: 1.25,
    description: "Centre rows with the best view",
  },
  {
    id: "normal",
    name: "Normal",
    rows: ["O", "P", "Q", "R", "S", "T", "U", "V"],
    priceMultiplier: 1,
    description: "Front rows at a great value",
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
) {
  return Math.round(basePrice * category.priceMultiplier);
}

export function getSeatPrice(basePrice: number, seat: string) {
  return getCategoryPrice(basePrice, getSeatCategory(seat));
}

export function calculateSeatTotal(basePrice: number, seats: string[]) {
  return seats.reduce(
    (total, seat) => total + getSeatPrice(basePrice, seat),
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
