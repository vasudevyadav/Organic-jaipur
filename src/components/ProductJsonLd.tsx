import { SITE_URL } from "@/lib/constants";
import { serializeJsonLd } from "@/lib/json-ld";
import { productDisplayName } from "@/lib/utils";

type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  price: number;
  inStock: boolean;
  unit: string;
};

type Props = {
  product: Product;
  variants: Product[];
  averageRating: number;
  reviewCount: number;
};

export default function ProductJsonLd({ product, variants, averageRating, reviewCount }: Props) {
  const absoluteImage = encodeURI(
    product.imageUrl.startsWith("http") ? product.imageUrl : `${SITE_URL}${product.imageUrl}`,
  );
  const productFamily = product.name.split(",")[0].trim();
  const productGroupId = `${SITE_URL}/products#product-group-${encodeURIComponent(productFamily)}`;

  const json = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${SITE_URL}/products/${product.slug}#product`,
    sku: product.id,
    name: `${productDisplayName(product.name, product.unit)} - ${product.unit}`,
    description: product.description,
    image: absoluteImage,
    url: `${SITE_URL}/products/${product.slug}`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/products/${product.slug}#webpage`,
      url: `${SITE_URL}/products/${product.slug}`,
      name: `${productDisplayName(product.name, product.unit)} - ${product.unit}`,
    },
    brand: { "@type": "Brand", name: "Organic Jaipur" },
    category: "Organic food",
    size: product.unit,
    isVariantOf: {
      "@type": "ProductGroup",
      "@id": productGroupId,
      name: productFamily,
      variesBy: "https://schema.org/size",
      hasVariant: variants.map((variant) => ({
        "@type": "Product",
        "@id": `${SITE_URL}/products/${variant.slug}#product`,
        sku: variant.id,
        name: `${productDisplayName(variant.name, variant.unit)} - ${variant.unit}`,
        size: variant.unit,
        url: `${SITE_URL}/products/${variant.slug}`,
        image: encodeURI(
          variant.imageUrl.startsWith("http")
            ? variant.imageUrl
            : `${SITE_URL}${variant.imageUrl}`,
        ),
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: variant.price,
          availability: variant.inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          url: `${SITE_URL}/products/${variant.slug}`,
        },
      })),
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/products/${product.slug}`,
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE_URL}/#organization` },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
        shippingLabel: "Free in Jaipur; ₹100 elsewhere in Rajasthan; ₹150 elsewhere in India",
        shippingSettingsLink: `${SITE_URL}/shipping-policy`,
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IN",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 1,
        merchantReturnLink: `${SITE_URL}/return-refund-policy`,
      },
    },
    ...(reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(averageRating.toFixed(1)),
            reviewCount,
          },
        }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(json) }}
    />
  );
}
