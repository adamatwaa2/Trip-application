# Morocco collection: implementation and remaining assets

Updated the existing Planet Infinity Next.js website, whose canonical origin is https://planetinfinity.online. This is the existing `adamatwaa2/Trip-application` project, not the separate Planet Infinity OS or Booking Sites. No new Site was created and no production deployment was performed.

## Source and public content

Read the full original supplier attachment, `Explore-Morocco-DMC_B2B-Group-Programmes_11-1.pdf`, from the referenced Morocco conversation. The original stays outside the repository and public files. Public itinerary copy uses its proposed longest versions (9, 9, 7 and 7 days respectively), with shorter-version distinctions. All details remain provisional. The ambiguous 5-day Sahara and Northern Morocco day-by-day schedules are withheld pending supplier clarification. Starting estimates are explicitly USD 676 / 832 / 592 / 540 per person for the shortest proposed options, based on 15–18 sharing twin/double rooms; flights and visas are excluded. No costs, markups, internal pricing, ZIP files, dates or payment links were added.

## Files still missing

The referenced conversation lists these generated files as `sandbox:/mnt/data/...` links, but its readable attachments expose only the supplier original. Searched the project, task documents, Downloads and temporary attachment directories; none of these four guest files were available to open or verify:

- Planet_Infinity_Morocco_Surf_Ocean.pdf
- Planet_Infinity_Morocco_Imperial_Cities.pdf
- Planet_Infinity_Morocco_Marrakech_Sahara.pdf
- Planet_Infinity_Morocco_Northern_Morocco.pdf

The optional Planet_Infinity_Morocco_Collection.pdf is also unavailable. Do not substitute the private supplier source, internal pricing PDF or all-files ZIP. Each program displays a plain brochure-unavailable notice, rather than a broken or fabricated download link.

After recovery, open and review each exact PDF for internal information and itinerary ambiguity, including its illustration disclosure. Keep the 5-day schedules explicitly provisional or correct them after supplier confirmation. Put only reviewed guest PDFs under `public/documents/travel/morocco/`, then populate the corresponding `brochureUrl` in `content/morocco-programs.ts`. Verify each download before deployment. The component already renders an individual download link when that reviewed URL is present.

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
- No live enquiry was submitted and no payment was initiated. Full guest PDF download verification is blocked by the missing files above.
