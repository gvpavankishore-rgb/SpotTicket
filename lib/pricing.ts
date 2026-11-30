export const BOOKING_CHARGE_AMOUNT = 18;

export function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export function calculateBookingCharges() {
  const bookingCharge = roundMoney(BOOKING_CHARGE_AMOUNT);
  return { bookingCharge, total: bookingCharge };
}
