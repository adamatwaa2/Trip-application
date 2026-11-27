# Travel supplier intake

The editorial catalog in `content/travel-catalog.ts` is independent of the existing Supabase booking inventory. An enquiry page is not a sellable trip. Existing bookings, events, payments and admin inventory stay on their current routes.

## Add a supplier packet

1. Match the program's stable `destination` and `slug` (e.g. `egypt` / `siwa`). Keep private supplier costs and contracts outside `public/` and outside Git. Store originals privately, not as guest downloads.
2. Review the supplier PDF. Record actual duration, destination starting city, route, accommodation, transport, meals, activities, permits, cancellation terms and operating conditions. Do not fill missing facts by inference. The `ideas` list is provisional, never an inclusion list.
3. Put only approved guest-facing PDFs in `public/documents/travel/<destination>/<slug>/`; add their URL and label to `supplier.documents`. Record `supplier.reviewedAt` only after review.
4. Put approved, licensed photos in `public/images/travel/<destination>/<slug>/`; populate `gallery` with URL and accurate alt text. Current landscape drawings are decorative placeholders, not supplier photographs.
5. Populate `duration` and `startingPoint` with verified values. Keep `quote` null until there is an approved amount, explicit currency, validity date, inclusions, exclusions and applicable nationality/residency admission rules. Supplier costs belong only in private operational records. No live exchange rates or automatic nationality pricing are implemented.
6. Publish reviewed editorial details deliberately. The current page remains quote-on-request; reviewed gallery images and guest PDFs render once `supplier.reviewedAt` is a valid date. The `quote` field never becomes an automatic public price: review its validity and final presentation when real prices arrive. To enable paid bookings, use the existing admin catalog workflow after approval; never turn an editorial record into a paid offer automatically.

## Status and scheduling

- `coming-soon`: a provisional hub card only, no product route, price or availability claim.
- `enquiry`: a program page and tailored-proposal request; no payment or inventory promise.
- Private/custom programs are evergreen catalogue entries. A date request is subject to supplier confirmation.
- Calendar group entries use future ISO `scheduledAt` values from published trip date choices or the published trip departure timestamp. The calendar does not infer dates from titles or text. Existing trips without structured date choices remain accessible in the trip experience listing.
- Calendar experiences use future published event `startsAt` values. Demo records, past dates and linked duplicate trip events are excluded.
- No group or themed dates have been invented or seeded.

## Enquiries

`/travel-enquiry?program=siwa` preselects the program. The existing request action validates travel context and saves it in the existing `selections` object: customer origin, requested destination starting point, preferred quote currency, optional admission context, flight assistance and land-only basis. It uses the existing request inbox and success/error handling. Local previews are explicitly labelled and do not submit live requests. No database migration is required.
