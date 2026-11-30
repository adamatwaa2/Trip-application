# Morocco collection: implementation and remaining assets

Updated the existing Planet Infinity Next.js website, whose canonical origin is https://planetinfinity.online. This is the existing `adamatwaa2/Trip-application` project, not the separate Planet Infinity OS or Booking Sites. No new Site was created and no production deployment was performed.

## Source and public content

Read the full original supplier attachment, `Explore-Morocco-DMC_B2B-Group-Programmes_11-1.pdf`, from the referenced Morocco conversation. The original stays outside the repository and public files. Public itinerary copy uses its proposed longest versions (9, 9, 7 and 7 days respectively), with shorter-version distinctions. All details remain provisional. The ambiguous 5-day Sahara and Northern Morocco day-by-day schedules are withheld pending supplier clarification. Starting estimates are explicitly USD 676 / 832 / 592 / 540 per person for the shortest proposed options, based on 15–18 sharing twin/double rooms; flights and visas are excluded. No costs, markups, internal pricing, ZIP files, dates or payment links were added.

## Brochures recovered and linked - 2026-11-30

The user supplied all four individual customer PDFs and the optional 16-page public collection from Downloads. Read all individual pages, rendered all 16 collection pages, and verified that collection page text matches the four individual files. Original files were copied unchanged into public/documents/travel/morocco/ after review; file hashes and page counts are recorded in morocco-brochure-review.json. Supplier costs, margins and internal negotiation material were not present in the customer editions. The internal pricing PDF was never copied into the project.

All four program cards and detail pages now offer their own PDF download. The collection note offers the combined PDF. Download notices explicitly say the brochures are provisional and contain illustrations, not photographs; the two ambiguous 5-day schedules still require supplier confirmation. Supplier terms remain unfinished and enquiry-only behavior is retained.

## Photography

Licenses verified on Wikimedia Commons on 2026-11-28. All assets are real destination photographs, downloaded and resized to WebP. Cards and detail pages link to the original source and license, credit the photographer, disclose resizing/cropping, and clarify that these are destination images rather than confirmed hotels or services. Share-alike adaptations retain their respective licenses.

| Local file under public/images/travel/morocco | Author | License | Source |
| --- | --- | --- | --- |
| surf-ocean.webp | Heather Cowper / Heather on her travels | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Blue_fishing_boats_on_the_beach_at_Taghazout_(8591461201).jpg |
| imperial-cities.webp | Petar Milošević | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Bab_Bou_Jeloud_(Fes,_Marocco).jpg |
| marrakech-sahara.webp | Mustang Joe | CC0 1.0 | https://commons.wikimedia.org/wiki/File:The_Merzouga_dunes_of_Morocco.jpg |
| northern-morocco.webp | Mark Fischer | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:Chefchaouen_Street.jpg |

## Verification

- TypeScript check passed.
- Existing local preview at port 3100: country hub, all four detail routes and the program enquiry route returned HTTP 200.
- Enquiry initial destination correctly reads `Northern Morocco, Morocco`, correcting the previous hardcoded Egypt suffix for non-Egypt programs.
- Country hub browser inspection: four distinct cards, correct prices, individual itinerary and enquiry links; preserved header/footer and Morocco branding.
- Phone viewport 390 × 844: country hub has no horizontal overflow; inspected card layout and real photographs. Sahara detail page also has seven itinerary days and no horizontal overflow at the same phone size. The booking-request link successfully opens the existing enquiry form with `Marrakech & Sahara, Morocco` prefilled. All four photographs verified loaded in the browser.
- No live enquiry was submitted and no payment was initiated. 2026-11-30: all five PDF URLs returned HTTP 200 with application/pdf and matching source SHA-256 hashes. The internal pricing PDF and all-files ZIP URLs returned 404. Downloaded the Sahara brochure using the actual mobile button; it saved successfully. New download controls have no horizontal overflow at 390px width.
