# Desert journey implementation and rollout

Updated 30 November 2026. This change belongs to the existing `adamatwaa2/Trip-application` repository and Vercel `trip-application` project. It does not create a separate site.

## Delivered source changes

- `content/desert-journeys.ts`: DUNE 6D/5N (White Desert 2D/1N, one transit night and three Siwa nights), both White Desert durations, and Siwa 4D/3N. Two DUNE themed nights and a proposed movie night are clearly subject to final arrangements.
- `components/DesertJourneyPage.tsx`, `app/desert-journeys.css` and the existing trip/destination routes: cards and detail pages using existing site components, fonts and design tokens. The existing Egyptian editorial URLs redirect to the new detail pages. Other destinations remain intact.
- `components/DesertBookingFlow.tsx`: group versus private request, dates, traveler roster, room distribution, transport, safari and vehicle extras, price breakdown, policy acceptance and review. Responsive layout was inspected at a 390 × 844 viewport. Five travelers in one double and one triple Seliyaa Standard room plus two safari places produced an indicative EGP 42,200 total. Room allocation mismatches blocked progress. No inquiry or payment was sent during browser QA.
- `lib/desert-pricing.ts`, `lib/desert-inventory.ts`, `app/actions/desert-booking.ts`: integer-piaster calculations, server-side offer/version checks, live availability reads and backend-unavailable behavior. Private inquiries use the existing request inbox and reference workflow. Payment is impossible on the provisional editorial estimates.
- `components/AdminDesertOffer.tsx`, `app/actions/desert-offers.ts`, and the existing trip admin page: operator-reviewed departure capacity, room-specific per-person rates, transport basis, optional extras, deposit percentage and terms. Dates use Cairo time. Ordinary catalog saves preserve these offers.
- `lib/paymob/desert-checkout.ts`, the existing payment action/page and callback: server-created checkout, deposit/full amounts, an atomic persisted attempt before requesting an intention, reuse on concurrent clicks, and retry only after a verified terminal decline. Ambiguous attempts require reconciliation. The callback validates HMAC, integration, order binding, amount and currency; it permits pending-to-success transitions and prevents repeated credit or success downgrades. Authorizations/refunds/voids cannot count as newly captured payments.
- `supabase/migrations/20261128210814_desert_journey_booking.sql`: additive functions and indexes using existing bookings/payments/guest/policy tables. Booking creation locks inventory and recalculates prices independently in PostgreSQL. Anonymous legacy booking functions cannot bypass the new journey pricing. Administrator-reviewed private quote conversion remains available. No rates, trips or dates are seeded.
- `content/trips/types.ts`, `lib/travel-calendar.ts`, `app/sitemap.ts`: approved group departures and new journey URLs. Provisional dates never enter the calendar.
- `app/fonts.ts` and `app/typefaces/`: the same Plus Jakarta Sans and IBM Plex Sans Arabic families are self-hosted with their OFL licences. This fixes the pre-existing Google font loader failure encountered during local builds. Clash Display remains unchanged.

## Assets and pricing

The five existing DUNE destination photographs were checked as real WebP files and retain the existing photographer/licence credits. Seven supplied Seliyaa JPEGs were visually reviewed and copied without modification; hashes and attachment provenance are recorded in `docs/siwa-asset-review.json`. Exact room-tier assignments remain unverified and are not claimed. Private supplier rate posters were not copied into public assets. No AI image generation was used.

The supplied Siwa 4D/3N Arabic and English guest PDFs were reviewed across all six pages each and added unchanged to the Siwa page on 30 November 2026. Their hashes are recorded in `docs/siwa-pdf-assets.json`. The supplied internal pricing PDF is retained outside Git/public assets; its private admin upload is blocked while Supabase is inactive. White Desert and DUNE guest PDFs remain outstanding. Taghaghien supplied room collages can be viewed inside the new Siwa PDFs; a separate website gallery still needs verified source images. Before adding evergreen White Desert PDFs, verify their actual contents and remove early-bird language.

Previous group prices (3500/3900 and 5900/6800), Siwa room estimates and DUNE starting estimates are historical proposals, not payable offers. Current display estimates remain explicitly provisional. Cairo transfer is EGP 900/person only for White Desert where excluded; it is never added again to Siwa/DUNE. Djara is a 3-day-only optional EGP 7000/vehicle estimate, with at least four travelers and operator-confirmed vehicle capacity required. Siwa safari remains an optional EGP 1500/person estimate. No deposit percentage, supplier availability or departure has been invented.

## Verification

- `npm run test:desert`: pricing, mixed room occupancy, deposits, transport deduplication, Djara eligibility/capacity, safari quantities, invalid selections, real asset signatures, HMAC tampering and the actual callback HTTP handler with mocked local dependencies. No outbound payment calls.
- `npm run test:desert:database`: isolated PostgreSQL using pinned PGlite. The migration compiles; tests cover authoritative totals, request replay protection, denied legacy entry, atomic checkout claims, early callbacks waiting for signed order binding, pending-to-success transitions, callback replay, amount/currency mismatch rejection and retry after a verified decline. This is not a test against the live Supabase schema.
- `npm run test:travel`: calendar filtering and existing travel-request/catalog invariants. Its Egypt assertion is scoped to Egypt so the concurrently added Morocco catalog is preserved.
- Existing Cairo date/time and event navigation checks; TypeScript checking; production build; browser checks. See the final deployment result for the exact published environment.

## Outstanding live configuration

1. The connected `planet-infinity-web` Supabase project (`dnjeghmqieyqgafwuemj`) is INACTIVE. A restore attempt was rejected because the organization has unpaid invoices. No invoice was paid and no account/billing setting was changed. Live requests, schema inspection and full end-to-end booking/payment verification remain blocked.
2. After the account is restored, inspect the actual schema, grants, active policies and existing payment rules before applying the migration. Then run database advisories and sandbox integration checks. The migration has not been applied to production.
3. Create/review the operational trip records with the exact journey slugs, approve supplier room rates and availability, transport, permits and cancellation/deposit balance terms in the admin panel. Only then open a departure. Private dates remain reviewed quote requests.
4. Existing Paymob credentials were neither printed nor changed. No live checkout, charge or test transaction was made. A sandbox lifecycle test still needs a working backend and a confirmed sandbox integration. Ambiguous payment attempts must be reconciled against Paymob before another intention is allowed.
5. Recover and review the White Desert/DUNE guest PDFs and standalone Taghaghien room images. The Siwa Arabic and English PDFs are now available on the Siwa page. Upload the internal Siwa pricing PDF only to the existing private admin document bucket after the backend is restored.

## Deployment boundary

Changes are prepared on `codex/desert-trip-review`, an isolated worktree of the existing repository. Existing committed Morocco/Georgia work is retained. Uncommitted destination-layout changes from the shared checkout are not overwritten or included. The user requested publication on the actual website after reviewing the preview. The production release includes the informational pages and the two Siwa guest PDFs, merged with the latest published Jordan/Georgia/Morocco work. Online booking/inquiry submission remains explicitly unavailable while the backend is inactive; no live database migration or payment test is included in this release.
