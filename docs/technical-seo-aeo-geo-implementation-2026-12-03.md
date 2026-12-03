# Organic Jaipur technical SEO, AEO and GEO implementation

Reviewed and implemented: 3 December 2026 (IST)  
Production origin checked: https://organicjaipur.store  
Deployment: not performed

## Project and deployment audit

- Next.js 16.3 App Router, React 19, TypeScript, Tailwind CSS 4 and Prisma 6 with PostgreSQL.
- Products, prices, stock, pack sizes and reviews are database-backed. Blog posts, making-process content, Jaipur localities and Rajasthan cities are repository data.
- The deployed response headers identify Vercel. The repository contains a Prisma migration/deploy workflow and no code change in this implementation alters the database, authentication, checkout, Razorpay, orders or admin behavior.
- Existing SEO foundations include canonical metadata, Open Graph/Twitter metadata, Product and Offer JSON-LD, Organization/LocalBusiness/Store and WebSite JSON-LD, BreadcrumbList, BlogPosting, visible FAQs, dynamic product routes, and an hourly database-backed sitemap.

## Verified issues and fixes

| Area | Before | After |
| --- | --- | --- |
| Robots | All routes, including private/account/checkout/API routes, were crawlable. | Public content remains crawlable, while admin, API, account, cart, checkout, order confirmation, tracking, wishlist and internal search routes are disallowed for the general and named search/AI agents. Existing GPTBot, ClaudeBot and Google-Extended policy remains unchanged. |
| Sitemap | Product, blog, process and top-level landing pages were present, but 18 Jaipur locality and 8 Rajasthan city pages were omitted. | All 26 existing canonical location pages are generated from their source data. The verified local sitemap contains 69 unique URLs and no duplicates. |
| llms.txt | Brand, categories, policies and FAQs were present, but individual product/blog URLs, process index and social profiles were missing. | In-stock storefront products and descriptions are loaded from Prisma hourly; process pages, all blog articles and official social profiles are included. A safe catalogue fallback remains available during database outages. |
| Product schema | Current product price, stock, image, SKU, reviews and return policy were dynamic, but pack variants and shipping-policy details were absent. | The current family’s visible size variants are represented with a stable ProductGroup, dynamic Product/Offer nodes, actual prices and stock. OfferShippingDetails links the visible India shipping rules. Genuine verified-purchase aggregate ratings remain conditional; none are fabricated. |
| Validation | Seasonal server-time checks caused two ESLint purity errors. | Narrow comments document and suppress only those intentional server-time checks; runtime behavior is unchanged. |

## Files changed

- `src/app/robots.ts`: added verified private-route crawl exclusions while retaining the existing crawler policy and canonical sitemap/host.
- `src/app/sitemap.ts`: added existing Jaipur locality and Rajasthan city routes from source data.
- `src/app/llms.txt/route.ts`: added hourly database-backed product entries, process links, articles and social profiles with an outage fallback.
- `src/components/ProductJsonLd.tsx`: added stable product-family variant and shipping-policy structured data.
- `src/app/(site)/products/[slug]/page.tsx`: supplies the already-rendered family variants to JSON-LD.
- `src/app/(site)/page.tsx` and `src/app/(site)/offers/december-2026-new-year-2027/page.tsx`: documented intentional server-time checks so lint completes without errors.
- This report.

No UI, CSS, database schema, URL, payment, cart, authentication, order or API behavior was changed.

## Validation results

- `npx tsc --noEmit`: passed.
- `npm run lint`: passed with zero errors and 11 existing `no-img-element` warnings.
- `npm run build`: passed after network access was allowed for the two configured Google Fonts; 100 routes generated.
- Built-app endpoint checks: `/robots.txt` 200 `text/plain`, `/llms.txt` 200 `text/plain; charset=utf-8`, `/sitemap.xml` 200 `application/xml`.
- Sitemap check: 69 URLs, 69 unique, all returned HTTP 200 locally; includes 18 Jaipur locality and 8 Rajasthan city URLs.
- Representative routes checked: homepage, products, blog, checkout and account login returned HTTP 200. No order or payment was submitted.
- Representative product HTML contains Product, ProductGroup, OfferShippingDetails and MerchantReturnPolicy data.
- `npm run test:accordions`: all desktop, 375 px, 320 px, keyboard, ARIA and no-JavaScript checks passed.
- Live checks before implementation: production robots.txt, llms.txt and sitemap.xml returned HTTP 200 with the expected content types.

## OpenAI domain verification

No apex TXT value was returned by the public DNS lookup for `organicjaipur.store` on 3 December 2026. This does not prove that no verification exists in a private OpenAI account, but there is no publicly visible token to confirm.

Status: **pending manual configuration**. Do not invent a token.

1. In the applicable ChatGPT Business/Admin Console identity flow, or ChatGPT Business Hub business-claim flow, start domain verification for the exact domain.
2. Copy the TXT record type, host/name and value shown by OpenAI.
3. At the DNS provider, add a new TXT record using those exact values. Use `@` only if the provider/OpenAI flow specifies the apex.
4. Do not replace or edit A, AAAA, CNAME, MX, SPF, DKIM, DMARC or unrelated TXT records.
5. Wait for propagation, then use the OpenAI flow’s Verify/Check Domain action.

Domain verification proves domain control for the applicable OpenAI feature. It is separate from ChatGPT Search crawling, citation, indexing or ranking.

## Remaining manual work and recommendations

- Deploy only after approval, then repeat the live endpoint/status and structured-data checks against production.
- In Google Search Console, submit `https://organicjaipur.store/sitemap.xml`, inspect the homepage and representative product/blog/location URLs, review Page Indexing and Merchant listings/Product snippets reports, and monitor Core Web Vitals using field data.
- Test a representative deployed product with Google Rich Results Test and Schema.org Validator. Local JSON parsing and presence checks cannot reproduce Google’s live eligibility decision.
- Use Search Console URL inspection for the newly added location sitemap URLs; sitemap inclusion does not guarantee indexing.
- Review the 11 existing raw `<img>` warnings separately. They are mostly authentication, policy, tracking and admin imagery; changing them was outside this no-design-change implementation and is not required for correctness.
- Real batch reports, certifications and customer evidence must be supplied by the business before being published. No claims or ratings were invented.
- `llms.txt` is a machine-readable aid, not an indexing or ranking control.

## Deployment and rollback

Deployment:

1. Review the seven code-file changes and this report.
2. Commit on a dedicated branch.
3. Run `npm run lint`, `npx tsc --noEmit`, `npm run build` and `npm run test:accordions` in CI or staging.
4. Deploy through the existing Vercel workflow; no migration is required.
5. Verify the three SEO endpoints and representative public/private routes on production.

Rollback: revert the deployment/commit containing these changes and redeploy the prior known-good commit. No database rollback is required because this implementation contains no schema or data migration.
