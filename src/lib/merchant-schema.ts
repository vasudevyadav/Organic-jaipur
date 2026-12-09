import { INDIA_SHIPPING_CHARGE } from "@/lib/shipping";
import { SITE_URL } from "@/lib/constants";

const dayRange = (minValue: number, maxValue: number) => ({
  "@type": "QuantitativeValue",
  minValue,
  maxValue,
  unitCode: "DAY",
});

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
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    handlingTime: dayRange(0, 2),
    transitTime: dayRange(0, 7),
  },
  shippingLabel: "Free in Jaipur; ₹100 elsewhere in Rajasthan; up to ₹150 elsewhere in India",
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
  returnMethod: "https://schema.org/ReturnByMail",
  returnFees: "https://schema.org/FreeReturn",
  refundType: [
    "https://schema.org/FullRefund",
    "https://schema.org/StoreCreditRefund",
  ],
  merchantReturnLink: `${SITE_URL}/return-refund-policy`,
} as const;
