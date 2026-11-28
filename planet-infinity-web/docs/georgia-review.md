# Georgia brochure and destination review

Status: review draft only, 28 November 2026. Not approved for live publication.

## Source evidence and blocking input

The linked chat **تسعير برامج جورجيا** (6b0b182d-4f84-83e9-a69f-dc2e9e094b37) was retrieved in full as exposed by the chat tool. It contains the program names, durations and indicative pricing calculation, but returns no attachments. The original three Georgia B2B DOCX offers were not found in the inspected workspace, Downloads or available attachment-preview files.

Required source files: 5-day Tbilisi, 6-day Tbilisi/Batumi, 7-day 3-star.

Daily itineraries, hotel names, meal plans, guide language, transport/transfer details, admissions and supplier terms **have not been verified**. The brochures explicitly withhold these details. They are polished customer-copy previews, not completed customer sales brochures. No supplier discrepancy can responsibly be asserted until the offers are available.

## Internal pricing worksheet — never copy into public content

Basis: 20 paying travelers, 10 double rooms, provisional USD 40 operating expenses per person. Formula: `(supplier rate + 40) / 0.70`; retail prices are rounded upward to the requested amounts. This is gross margin after these direct expenses, before any remaining overhead and taxes; it is not net profit.

| Program / category | Prior-chat supplier rate USD | Direct cost with operating allowance | Exact 30% price | Indicative regular price | Rounded gross margin |
|---|---:|---:|---:|---:|---:|
| 5 days / 4-star | 245 | 285 | 407.14 | 410 | 30.49% |
| 5 days / 5-star | 435 | 475 | 678.57 | 680 | 30.15% |
| 6 days / 4-star | 385 | 425 | 607.14 | 610 | 30.33% |
| 6 days / 5-star | 480 | 520 | 742.86 | 745 | 30.20% |
| 7 days / 3-star | 295 | 335 | 478.57 | 480 | 30.21% |

These supplier figures are copied from the prior assistant's summary, not verified against the offers. Confirm the USD 40 allowance against leader costs, marketing, fees, transport and contingency. Reprice smaller groups and private trips separately. No early-bird or last-chance offer has been added.

## Supplier reconciliation before release

Compare each original offer's price table, title, day-by-day route and inclusions line by line. Record source paragraph/table references and request written clarification for contradictions. Specifically confirm:

- Day/night count and number of hotel nights in each city; 6-day arrival/departure airports and any return to Tbilisi.
- Exact hotel properties, local category, seasonal supplements, breakfast, room occupancy and single/child policies.
- Whether 20 travelers means 20 paying guests; leader/driver/guide rooms and any complimentary place conditions.
- Vehicles, driver hours, guide language, airport transfers, intercity transfer and baggage limits.
- Admissions, cable cars, mountain 4x4 access and seasonal/weather alternatives. Photos are inspiration, not promises of included stops.
- Meals and drinks, taxes/fees, nationality/residency-dependent charges, currency, price validity and blackout dates.
- Deposit, payment deadline, cancellation/refund terms and minimum group size.

No confirmed supplier discrepancies are recorded yet: the missing originals prevent a comparison.

## Website integration

The existing Next.js country page `/destinations/georgia` now includes `GeorgiaPrograms`, using `content/georgia-programs.json`. Existing country branding, header, footer, generic route records, other countries, and booking/data flows are preserved. The three new cards are editorial previews, not bookable inventory.

PDFs and destination photo assets are at `public/georgia/`; matching deliverable copies are at `output/pdf/`. Each card has a PDF preview download and separate Group Trips / Private Trips inquiry links. The component uses the existing configured WhatsApp contact; no messages were sent. With no valid contact configured, links fall back to the existing Contact page (which does not prefill or submit an inquiry form).

Photo credits and license links appear in each individual PDF and in the destination page disclosure. The catalogue also contains credits in its program chapters. Adapted images are CC BY-SA 4.0; brochure copy is a separate collection. No logo was created or modified.

Before deploying: ingest and reconcile all original offers, replace pending itinerary/service copy, regenerate all four PDFs, recheck prices and actual operating allowance, obtain the user's explicit confirmation, then follow the website's existing deployment workflow. Nothing has been deployed or pushed from this task.

## Reproduction

`scripts/prepare-georgia-assets.py` downloads source photos once and prepares existing brand fonts. It needs Pillow, fontTools and Brotli. `scripts/build-georgia-brochures.py` requires ReportLab, Pillow and pypdf and generates the three previews and combined catalogue from the shared public JSON. Private pricing calculations stay in this document only.

Local review outputs and fonts under `tmp/georgia` are intermediates, not deployment assets.

## Verification results

- TypeScript check passed after the Georgia changes.
- `/destinations/georgia` rendered successfully in the browser at desktop width and 390px width; no horizontal overflow at 390px, all three new photos loaded, all six program inquiry links use the existing WhatsApp number and distinguish program and trip type. No inquiry was sent.
- All four PDF download URLs returned HTTP 200 with `application/pdf` locally.
- All four PDFs were reopened and every page rendered for inspection: three 2-page previews and one 7-page catalogue. Embedded raster images, credits, source/license links, expected retail prices, matching public/output copies and absence of private cost figures were checked. Catalogue page numbers and bookmarks were verified.
- Production build passed on retry after the existing build lock cleared: compilation, TypeScript, page data collection and all 57 static pages completed successfully. A separate TypeScript run overlapped build-generated files being refreshed and reported missing generated files; the completed production build subsequently passed TypeScript.
- The existing `check-travel-catalog.mjs` check failed resolving `content/morocco-programs` from the concurrently modified travel catalogue. This failure lies outside the Georgia files; no unrelated content was reverted or changed.
