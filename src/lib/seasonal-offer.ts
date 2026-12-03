import { ONLINE_PAYMENT_DISCOUNT_PERCENT } from "@/lib/constants";

export const SEASONAL_OFFER_START = Date.parse("2026-12-01T00:00:00+05:30");
export const SEASONAL_OFFER_END = Date.parse("2027-01-02T00:00:00+05:30");

export const SEASONAL_OFFER_PATH = "/offers/december-2026-new-year-2027";
export const SEASONAL_OFFER_TITLE = "December 2026 & New Year 2027 Offer";
export const SEASONAL_OFFER_DETAILS = `Get ${ONLINE_PAYMENT_DISCOUNT_PERCENT}% off eligible prepaid orders from 1 December 2026 through 1 January 2027 (IST). Coupon stacking depends on the coupon terms. See your final discount at checkout.`;

export function seasonalOnlineDiscountPercent(now = Date.now()) {
  return now >= SEASONAL_OFFER_START && now < SEASONAL_OFFER_END
    ? ONLINE_PAYMENT_DISCOUNT_PERCENT
    : 0;
}
