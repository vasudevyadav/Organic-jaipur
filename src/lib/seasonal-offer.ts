import { ONLINE_PAYMENT_DISCOUNT_PERCENT } from "@/lib/constants";

export const SEASONAL_OFFER_START = Date.parse("2026-12-28T00:00:00+05:30");
export const SEASONAL_OFFER_END = Date.parse("2027-01-02T00:00:00+05:30");

export const SEASONAL_OFFER_PATH = "/offers/new-year-2027";
export const SEASONAL_OFFER_MAX_DISCOUNT = 50;
export const SEASONAL_OFFER_SAVINGS = `${ONLINE_PAYMENT_DISCOUNT_PERCENT}% off up to ₹${SEASONAL_OFFER_MAX_DISCOUNT}`;
export const SEASONAL_OFFER_TITLE = `New Year Offer 2027 — ${SEASONAL_OFFER_SAVINGS}`;
export const SEASONAL_OFFER_DETAILS = `Get ${SEASONAL_OFFER_SAVINGS} on eligible online payments from 28 December 2026 through 1 January 2027 (IST). Coupon stacking depends on the coupon terms. See your final discount at checkout.`;

export function seasonalOnlineDiscountPercent(now = Date.now()) {
  return now >= SEASONAL_OFFER_START && now < SEASONAL_OFFER_END
    ? ONLINE_PAYMENT_DISCOUNT_PERCENT
    : 0;
}

export function seasonalOnlineDiscount(subtotalAfterCoupon: number, now = Date.now()) {
  const discount = Math.min(
    SEASONAL_OFFER_MAX_DISCOUNT,
    Math.max(0, subtotalAfterCoupon) * seasonalOnlineDiscountPercent(now) / 100,
  );
  return Math.round((discount + Number.EPSILON) * 100) / 100;
}
