import { INDIA_SHIPPING_CHARGE, RAJASTHAN_SHIPPING_CHARGE } from "@/lib/shipping";
import { SITE_URL } from "@/lib/constants";

/**
 * Google does not support city names in OfferShippingDetails regions. The
 * maximum India-wide charge keeps the markup truthful while the linked policy
 * explains the lower Rajasthan rate and free Jaipur delivery.
 */
export const merchantShippingDetails = {
  "@type": "OfferShippingDetails",
  "@id": `${SITE_URL}/#shipping-details`,
  shippingRate: {
    "@type": "MonetaryAmount",
    maxValue: INDIA_SHIPPING_CHARGE,
    currency: "INR",
  },
  shippingDestination: {
    "@type": "DefinedRegion",
    addressCountry: "IN",
  },
  shippingLabel: `Free in Jaipur, ₹${RAJASTHAN_SHIPPING_CHARGE} elsewhere in Rajasthan, and ₹${INDIA_SHIPPING_CHARGE} elsewhere in India`,
  shippingSettingsLink: `${SITE_URL}/shipping-policy`,
} as const;

export const merchantReturnPolicy = {
  "@type": "MerchantReturnPolicy",
  "@id": `${SITE_URL}/#merchant-return-policy`,
  applicableCountry: "IN",
  returnPolicyCountry: "IN",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 1,
  itemCondition: [
    "https://schema.org/NewCondition",
    "https://schema.org/DamagedCondition",
  ],
  refundType: [
    "https://schema.org/FullRefund",
    "https://schema.org/StoreCreditRefund",
  ],
  merchantReturnLink: `${SITE_URL}/return-refund-policy`,
} as const;
