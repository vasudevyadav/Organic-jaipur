import { BUSINESS, SITE_NAME, SITE_URL, SOCIAL_LINKS } from "@/lib/constants";
import { serializeJsonLd } from "@/lib/json-ld";
import { merchantReturnPolicy } from "@/lib/merchant-schema";

export default function OrganizationJsonLd() {
  const sameAs = [BUSINESS.mapLink, ...SOCIAL_LINKS.map((link) => link.href)];
  const postalCodeMatch = BUSINESS.address.match(/\b(\d{6})\b/);
  const streetAddress = BUSINESS.address
    .replace(/,?\s*Jaipur,?\s*Rajasthan\s*\d{6}\s*$/i, "")
    .trim();

  const json = {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness", "Store"],
    "@id": `${SITE_URL}/#organization`,
    name: BUSINESS.name,
    alternateName: ["Organic Jaipur", "Organic Jaipur Store"],
    description:
      "Organic Jaipur Store is a Jaipur-based store with a farm in Pachewar, Tonk offering Bilona A2 ghee, cold-pressed oils, raw honey, and traditional Rajasthani pickles and chutneys.",
    url: SITE_URL,
    logo: `${SITE_URL}/product/download.png`,
    image: `${SITE_URL}/images/founder-with-a2-ghee-v1.png`,
    telephone: BUSINESS.phoneDisplay,
    email: BUSINESS.email,
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    paymentAccepted: "Cash on Delivery, Online payment through Razorpay",
    hasMap: BUSINESS.mapLink,
    geo: {
      "@type": "GeoCoordinates",
      latitude: BUSINESS.latitude,
      longitude: BUSINESS.longitude,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress,
      addressLocality: "Jaipur",
      addressRegion: "Rajasthan",
      ...(postalCodeMatch ? { postalCode: postalCodeMatch[1] } : {}),
      addressCountry: "IN",
    },
    location: {
      "@type": "Place",
      name: "Organic Jaipur Farm",
      address: { "@type": "PostalAddress", ...BUSINESS.farmAddress },
    },
    areaServed: [
      { "@type": "City", name: "Jaipur" },
      { "@type": "City", name: "Jodhpur" },
      { "@type": "City", name: "Udaipur" },
      { "@type": "City", name: "Kota" },
      { "@type": "State", name: "Rajasthan" },
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: BUSINESS.phoneDisplay,
      contactType: "customer service",
      areaServed: "IN-RJ",
      availableLanguage: ["Hindi", "English"],
    },
    knowsAbout: [
      "Bilona A2 ghee",
      "Cold-pressed mustard oil",
      "Raw honey",
      "Traditional Rajasthani pickles",
      "Farm-to-home food production",
    ],
    hasMerchantReturnPolicy: merchantReturnPolicy,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd([json, website]) }}
    />
  );
}
