"use client";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { submitDesertBooking } from "@/app/actions/desert-booking";
import type { DesertJourney } from "@/content/desert-journeys";
import type { DesertDepartureChoice } from "@/lib/desert-inventory";
import { defaultDesertBookingMode, priceDesertBooking, validateDesertSelection, type DesertOffer, type DesertSelection, type PriceLine } from "@/lib/desert-pricing";
import { PolicyAcceptance } from "./PolicyAcceptance";
import { PaymentProofStep, type PaymentProofValue } from "./PaymentProofStep";
import { Button } from "./Button";
import { cairoDateFromTimestamp, nextWeeklyDepartureDates, type WeeklyDepartureDay } from "@/lib/weekly-departures";
import { paymobChargeBreakdown } from "@/lib/paymob/fee";
import "@/app/desert-journeys.css";

const egp = (piasters: number) => `${(piasters / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })} EGP`;
function roomsForTravelers(travelers: number) {
  let remaining = Math.max(0, Math.min(40, Math.floor(travelers)));
  const counts = new Map<number, number>();
  while (remaining > 0) {
    const occupancy = Math.min(4, remaining);
    counts.set(occupancy, (counts.get(occupancy) ?? 0) + 1);
    remaining -= occupancy;
  }
  return Array.from(counts, ([occupancy, count]) => ({ occupancy, count }));
}
export function DesertBookingFlow({ journey, offers, departureChoices = [], inquiryOnly = false, serviceAvailable = true, initialProgram, weeklyDepartureDay, weeklyDepartureStartDate }: { journey: DesertJourney; offers: DesertOffer[]; departureChoices?: DesertDepartureChoice[]; inquiryOnly?: boolean; serviceAvailable?: boolean; initialProgram?: string; weeklyDepartureDay?: WeeklyDepartureDay; weeklyDepartureStartDate?: string | null }) {
  const isSiwa = journey.slug === "siwa-oasis";
  const isDune = journey.slug === "dune-siwa";
  const groupOnly = isSiwa || isDune;
  const defaultProgram = journey.variants?.some(v => v.slug === initialProgram) ? initialProgram! : journey.variants?.[0]?.slug ?? journey.slug;
  const weeklyRequestDay = journey.slug === "siwa-oasis"
    ? weeklyDepartureDay ?? journey.weeklyDepartureDay ?? "thursday"
    : weeklyDepartureDay;
  const hasDefaultOffers = offers.some(o => !o.tripSlug || o.tripSlug === defaultProgram);
  const hasDefaultGroupDates = departureChoices.some(choice => choice.tripSlug === defaultProgram && choice.available && choice.soldOut !== true);
  const [selection, setSelection] = useState<DesertSelection>({ slug: defaultProgram, mode: defaultDesertBookingMode(journey.slug, hasDefaultOffers || hasDefaultGroupDates, inquiryOnly), departureId: "", requestedDate: "", dateChoiceId: "", travelers: 2, tier: journey.tiers[0].id, rooms: [{ occupancy: 2, count: 1 }], cairoTransfer: false, safariTravelers: 0, djaraVehicles: 0, payment: "full" });
  const [step, setStep] = useState(0);
  const [guest, setGuest] = useState({ fullName: "", email: "", phone: "", notes: "", consent: false, website: "" });
  const [roster, setRoster] = useState([{ name: "", phone: "" }, { name: "", phone: "" }]);
  const [paymentMethod, setPaymentMethod] = useState<"paymob" | "manual">("paymob");
  const [paymentProof, setPaymentProof] = useState<PaymentProofValue | null>(null);
  const [result, setResult] = useState<{ reference: string; paymentToken?: string; receiptPending?: boolean; requestKind: "group" | "booking" | "inquiry" } | null>(null);
  const [error, setError] = useState(""); const [pending, startTransition] = useTransition();
  const requestKey = useRef(""); const busy = useRef(false); const heading = useRef<HTMLHeadingElement>(null);
  const change = <K extends keyof DesertSelection>(key: K, value: DesertSelection[K]) => { setSelection(current => ({ ...current, [key]: value })); setError(""); requestKey.current = ""; setPaymentProof(null); };
  const program = journey.variants?.find(v => v.slug === selection.slug);
  const programOffers = offers.filter(o => !o.tripSlug || o.tripSlug === selection.slug);
  const programDateChoices = departureChoices.filter(choice => choice.tripSlug === selection.slug);
  const hasExactDepartureChoices = programDateChoices.length > 0;
  const openDepartureChoices = programDateChoices.filter(choice => choice.available && choice.soldOut !== true);
  const canRequestConfiguredGroup = openDepartureChoices.length > 0;
  const requestDateChoices = hasExactDepartureChoices
    ? openDepartureChoices.flatMap(choice => {
      const date = cairoDateFromTimestamp(choice.scheduledAt ?? "");
      return date ? [{ id: choice.id, date, label: choice.label, detail: choice.detail }] : [];
    })
    : weeklyRequestDay && weeklyRequestDay !== "none"
      ? nextWeeklyDepartureDates(weeklyRequestDay, 12, new Date(), weeklyDepartureStartDate).map(date => ({ id: "", date, label: new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", dateStyle: "long" }).format(new Date(`${date}T12:00:00+02:00`)), detail: "" }))
      : [];
  const canRequestSiwaGroup = isSiwa && requestDateChoices.length > 0;
  const noSiwaDates = isSiwa && requestDateChoices.length === 0 && !programOffers.length;
  const noConfiguredDates = hasExactDepartureChoices && requestDateChoices.length === 0 && !programOffers.length;
  const requestOnlyGroup = selection.mode === "group" && programOffers.length === 0 && (canRequestSiwaGroup || canRequestConfiguredGroup);
  const noDuneDates = isDune && requestDateChoices.length === 0 && programOffers.length === 0;
  const offer = selection.mode === "group" ? programOffers.find(o => o.departureId === selection.departureId) : undefined;
  let quote: ReturnType<typeof priceDesertBooking> | undefined; let quoteError = "";
  if (offer) { try { quote = priceDesertBooking(selection, offer); } catch (e) { quoteError = e instanceof Error ? e.message : "Check your selection."; } }
  const canPay = Boolean(quote) && !inquiryOnly && serviceAvailable;
  const paymobAmount = quote ? paymobChargeBreakdown(quote.dueNow) : null;
  const tier = journey.tiers.find(t => t.id === selection.tier)!;
  const startingTierId = journey.tiers.find(t => t.startingEgp !== undefined)?.id ?? journey.tiers[0]?.id;
  let estimateUnknown = groupOnly && selection.tier !== startingTierId;
  const estimateLines: PriceLine[] = groupOnly
    ? journey.startingPrice && selection.tier === startingTierId ? [{ label: "Starting rate · " + tier.label, quantity: selection.travelers, unit: "person", unitAmount: journey.startingPrice * 100, amount: journey.startingPrice * 100 * selection.travelers }] : []
    : selection.rooms.map(room => {
      const rate = program ? program.earlyBirdEgp ?? program.startingEgp : room.occupancy === 1 ? undefined : tier?.startingEgp;
      if (!rate) estimateUnknown = true;
      const rateLabel = program?.earlyBirdEgp ? "Early bird estimate" : "Starting rate";
      return { label: `${program ? `${rateLabel} · ` : ""}${room.count} × ${room.occupancy}-person ${selection.tier === "camp" ? "camping allocation" : "room"}`, quantity: room.occupancy * room.count, unit: "person", unitAmount: (rate ?? 0) * 100, amount: (rate ?? 0) * 100 * room.occupancy * room.count };
    });
  if (selection.cairoTransfer && !offer?.transportIncluded) estimateLines.push({ label: "Optional Cairo return transfer", quantity: selection.travelers, unit: "person", unitAmount: 90000, amount: selection.travelers * 90000 });
  if (selection.safariTravelers) {
    if (offer?.safari !== null && offer?.safari !== undefined) estimateLines.push({ label: "Optional Siwa safari", quantity: selection.safariTravelers, unit: "person", unitAmount: offer.safari, amount: selection.safariTravelers * offer.safari });
    else estimateUnknown = true;
  }
  if (selection.djaraVehicles) estimateLines.push({ label: "Djara — vehicle capacity to confirm", quantity: selection.djaraVehicles, unit: "vehicle", unitAmount: 700000, amount: selection.djaraVehicles * 700000 });
  const lines = quote?.lines ?? estimateLines; const total = quote?.total ?? (estimateUnknown || !lines.length ? undefined : lines.reduce((sum, line) => sum + line.amount, 0));
  const move = (next: number) => { setStep(next); setError(""); requestAnimationFrame(() => heading.current?.focus()); };
  const check = (requireManualReceipt = true) => {
    const invalid = validateDesertSelection(selection); if (invalid) return invalid;
    if (step > 0 && (!guest.fullName.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(guest.email) || !/^[+\d\s()-]{6,40}$/.test(guest.phone) || roster.some(g => g.name.trim().length < 2 || !/^[+\d\s()-]{6,40}$/.test(g.phone)))) return "Enter valid contact details and a name and mobile number for each traveler.";
    if (requireManualReceipt && step === 2 && canPay && paymentMethod === "manual" && !paymentProof?.path) return "Upload your transfer receipt before submitting the booking.";
    return null;
  };
  const send = (inquiry: boolean) => {
    if (busy.current) return;
    const invalid = check(!inquiry); if (invalid || !guest.consent) { setError(invalid ?? "Accept the policies before continuing."); return; }
    if (!requestKey.current) requestKey.current = crypto.randomUUID();
    busy.current = true; setError("");
    startTransition(async () => {
      try {
        const response = await submitDesertBooking({ selection, ...guest, guests: roster, requestKey: requestKey.current, offerVersion: offer?.version, paymentMethod, paymentProof: paymentMethod === "manual" ? paymentProof : null }, inquiry);
        if (response.ok) { setResult({ reference: response.reference, paymentToken: "paymentToken" in response ? response.paymentToken : undefined, receiptPending: "receiptPending" in response ? response.receiptPending : false, requestKind: requestOnlyGroup ? "group" : canPay ? "booking" : "inquiry" }); requestAnimationFrame(() => heading.current?.focus()); }
        else setError(response.error);
      } catch { setError("We could not confirm receipt. Your details are still here; please try again."); }
      finally { busy.current = false; }
    });
  };
  if (result) return <section className="pi-desert-flow" role="status"><h2 ref={heading} tabIndex={-1}>{result.paymentToken || result.receiptPending ? "Your booking is being reviewed." : result.requestKind === "group" ? "Your group booking request is received." : "Your inquiry has been received."}</h2><p>Reference: <strong>{result.reference}</strong></p><p>{result.paymentToken ? "Your booking record is ready. Continue to secure Paymob checkout; final confirmation follows payment verification and service confirmation." : result.receiptPending ? "Your booking and transfer receipt were sent to Admin for verification. Your place is confirmed only after the payment and trip details are approved." : result.requestKind === "group" ? `We received your request for ${selection.requestedDate}. The team will confirm room availability and the final price. No room, place or payment is reserved yet.` : "No place or room is reserved and no payment has been requested. We’ll follow up with a reviewed proposal."}</p>{result.paymentToken ? <Link className="pi-btn pi-btn--primary" href={`/pay/${result.paymentToken}`}>Continue to Paymob</Link> : <Link href={`/trips/${journey.slug}`}>Back to the journey</Link>}</section>;
  return <div className="pi-desert-flow">{!serviceAvailable ? <p role="status">Online booking and inquiry submission are temporarily unavailable. You can explore your choices here, or <Link href="/contact">contact Planet Infinity</Link> to plan your trip.</p> : null}<ol className="pi-desert-flow__progress" aria-label="Booking progress">{["Your choices", "Traveler details", "Review & submit"].map((label, index) => <li key={label} aria-current={step === index ? "step" : undefined}>{index + 1}. {label}</li>)}</ol><div className="pi-desert-flow__grid"><form onSubmit={event => { event.preventDefault(); const invalid = check(); if (invalid) setError(invalid); else if (step < 2) move(step + 1); else if (serviceAvailable) send(!canPay); }}>
    <h2 ref={heading} tabIndex={-1}>{["Choose dates & room", "Traveler details", "Review your booking request"][step]}</h2>
    <fieldset disabled={pending}>
    {step === 0 ? <>
      <legend>Dates & accommodation</legend>
      {journey.variants?.length ? <label>White Desert program<select value={selection.slug} onChange={e => { const nextSlug = e.target.value; change("slug", nextSlug); change("departureId", ""); change("requestedDate", ""); change("dateChoiceId", ""); change("djaraVehicles", 0); change("cairoTransfer", false); const hasOffers = offers.some(o => !o.tripSlug || o.tripSlug === nextSlug); const hasDates = departureChoices.some(choice => choice.tripSlug === nextSlug && choice.available && choice.soldOut !== true); change("mode", hasOffers || hasDates ? "group" : "private"); }}><option value="white-desert-2-days">2 days / 1 night</option><option value="white-desert-3-days">3 days / 2 nights</option></select></label> : null}
      {!groupOnly ? <label>Trip type<select value={selection.mode} onChange={e => { change("mode", e.target.value as "group" | "private"); change("departureId", ""); change("requestedDate", ""); change("dateChoiceId", ""); change("cairoTransfer", false); }}><option value="private">Private / request a date</option><option value="group" disabled={!programOffers.length && !canRequestConfiguredGroup}>{programOffers.length ? "Join a confirmed group" : canRequestConfiguredGroup ? "Request a listed group date" : "No group dates open"}</option></select></label> : <p className="pi-desert-flow__triptype">{isDune ? "DUNE is a group trip · one published departure" : "Siwa departures are group trips · every Thursday"}</p>}
      {selection.mode === "group" && programOffers.length ? <label>Confirmed departure<select required value={selection.departureId} onChange={e => { change("departureId", e.target.value); change("cairoTransfer", false); change("payment", "full"); }}><option value="">Choose a departure</option>{programOffers.map(o => <option key={`${o.tripSlug ?? selection.slug}:${o.departureId}`} value={o.departureId}>{new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", dateStyle: "long" }).format(new Date(o.departureAt))} — {o.capacity} places currently available</option>)}</select></label>
        : requestDateChoices.length ? <label>{selection.mode === "group" ? (isSiwa && !hasExactDepartureChoices ? "Thursday group date" : "Group departure date") : "Preferred departure date"}<select required value={hasExactDepartureChoices ? selection.dateChoiceId ?? "" : selection.requestedDate} onChange={e => { const chosen = requestDateChoices.find(choice => (hasExactDepartureChoices ? choice.id : choice.date) === e.target.value); change("requestedDate", chosen?.date ?? ""); change("dateChoiceId", hasExactDepartureChoices ? chosen?.id ?? "" : ""); }}><option value="">Choose a {isSiwa && !hasExactDepartureChoices ? "Thursday " : ""}date</option>{requestDateChoices.map(choice => <option key={choice.id || choice.date} value={hasExactDepartureChoices ? choice.id : choice.date}>{choice.label}{choice.detail ? ` — ${choice.detail}` : ""}</option>)}</select><small>{selection.mode === "group" ? "Your request is tied to this group date. The team confirms the selected room, availability and final price before payment." : "The team confirms your preferred date, room and final price before payment."}</small></label>
        : hasExactDepartureChoices ? <p role="status">No configured Book Now dates are open. Check back for a new departure.</p>
          : groupOnly ? <p role="status">{isDune ? "No DUNE group departure is open online." : "No Siwa group departure dates are open right now."}</p>
            : <label>Preferred departure date<input required type="date" value={selection.requestedDate} onChange={e => change("requestedDate", e.target.value)} /><small>Subject to supplier and room confirmation.</small></label>}
      {!offers.length && !isSiwa && !isDune && !journey.variants?.length ? <p>No confirmed dates are available online. Your selected date is sent as a request for review.</p> : null}
      <div className="pi-desert-flow__fields"><label>Number of travelers<input required type="number" min={1} max={40} value={selection.travelers} onChange={e => { const count = Number(e.target.value); change("travelers", count); change("rooms", roomsForTravelers(count)); setRoster(current => Array.from({ length: Math.max(0, Math.min(count, 40)) }, (_, i) => current[i] ?? { name: "", phone: "" })); change("safariTravelers", 0); }} /></label><label>Accommodation<select value={selection.tier} onChange={e => change("tier", e.target.value)}>{isSiwa ? ["Seliyaa", "Taghaghien Island Resort"].map(property => <optgroup key={property} label={property}>{journey.tiers.filter(t => t.property === property).map(t => <option key={t.id} value={t.id}>{t.label}</option>)}</optgroup>) : journey.tiers.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}</select></label></div>
      <p>{selection.tier === "camp" ? "Camping allocation" : "Room distribution"}: allocate every traveler. Single-room prices must be confirmed where unavailable.</p>
      {selection.rooms.map((room, index) => <div className="pi-desert-flow__fields" key={index}><label>People in {selection.tier === "camp" ? "allocation" : "room"} {index + 1}<select value={room.occupancy} onChange={e => change("rooms", selection.rooms.map((r, i) => i === index ? { ...r, occupancy: Number(e.target.value) } : r))}>{[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} {n === 1 ? "person" : "people"}</option>)}</select></label><label>Number of {selection.tier === "camp" ? "allocations" : "rooms"}<input type="number" required min={1} max={40} value={room.count} onChange={e => change("rooms", selection.rooms.map((r, i) => i === index ? { ...r, count: Number(e.target.value) } : r))} /></label>{index > 0 ? <Button variant="tertiary" onClick={() => change("rooms", selection.rooms.filter((_, i) => i !== index))}>Remove room type {index + 1}</Button> : null}</div>)}
      {selection.rooms.length < 4 ? <Button variant="secondary" onClick={() => change("rooms", [...selection.rooms, { occupancy: 1, count: 1 }])}>Add room type</Button> : null}
      <p>{selection.rooms.reduce((n, r) => n + r.occupancy * r.count, 0)} allocated / {selection.travelers} travelers</p>
      <h3>Transport & extras</h3>
      {journey.slug.startsWith("white-desert") ? <label className="pi-desert-check"><input type="checkbox" disabled={offer?.transportIncluded} checked={selection.cairoTransfer} onChange={e => change("cairoTransfer", e.target.checked)} />{offer?.transportIncluded ? "Cairo transfer included — no extra charge" : `Request Cairo round-trip transfer — ${offer?.cairoTransfer !== null && offer?.cairoTransfer !== undefined ? egp(offer.cairoTransfer) : "indicative 900 EGP"} / person`}</label> : <p>Transport is included only as specified in your approved offer; the White Desert Cairo-transfer add-on is not added to this package.</p>}
      {["siwa-oasis", "dune-siwa"].includes(journey.slug) ? <label>Travelers requesting Siwa safari ({offer?.safari !== null && offer?.safari !== undefined ? egp(offer.safari) : journey.slug === "siwa-oasis" ? "price confirmed before payment" : "indicative 1,500 EGP"} / person)<input type="number" min={0} max={selection.travelers} value={selection.safariTravelers} onChange={e => change("safariTravelers", Number(e.target.value))} /></label> : null}
      {selection.slug === "white-desert-3-days" ? <label>Djara vehicles requested ({offer?.djara ? egp(offer.djara.perVehicle) : "indicative 7,000 EGP"} / vehicle)<input type="number" min={0} max={10} value={selection.djaraVehicles} onChange={e => change("djaraVehicles", Number(e.target.value))} /><small>Minimum 4 travelers. {offer?.djara?.confirmed ? `${offer.djara.capacity} travelers per confirmed vehicle; select enough vehicles for everyone.` : "Vehicle capacity and route must be confirmed before payment."}</small></label> : null}
    </> : step === 1 ? <><legend>Contact & traveler details</legend><label>Lead guest full name<input required minLength={2} maxLength={120} autoComplete="name" value={guest.fullName} onChange={e => setGuest({ ...guest, fullName: e.target.value })} /></label><div className="pi-desert-flow__fields"><label>Email<input required type="email" maxLength={254} autoComplete="email" value={guest.email} onChange={e => setGuest({ ...guest, email: e.target.value })} /></label><label>Mobile number<input required type="tel" maxLength={40} autoComplete="tel" value={guest.phone} onChange={e => setGuest({ ...guest, phone: e.target.value })} /></label></div>
      {roster.map((person, index) => <div className="pi-desert-flow__fields" key={index}><label>Traveler {index + 1} full name<input required minLength={2} maxLength={120} value={person.name} onChange={e => setRoster(current => current.map((g, i) => i === index ? { ...g, name: e.target.value } : g))} /></label><label>Traveler {index + 1} mobile<input required type="tel" maxLength={40} value={person.phone} onChange={e => setRoster(current => current.map((g, i) => i === index ? { ...g, phone: e.target.value } : g))} /></label></div>)}
      <label>Notes or questions (optional)<textarea rows={3} maxLength={2000} value={guest.notes} onChange={e => setGuest({ ...guest, notes: e.target.value })} /></label><div hidden aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={guest.website} onChange={e => setGuest({ ...guest, website: e.target.value })} /></label></div><p>Your contact details are used to arrange this journey. No marketing subscription is added.</p>
    </> : <><legend>Review your selection</legend><div className="pi-desert-flow__review"><p><strong>{journey.title}</strong><br />{program?.duration ?? journey.duration}<br />{selection.mode === "group" ? `${offer ? "Confirmed group departure" : "Group date"}: ${offer ? new Date(offer.departureAt).toLocaleDateString("en-GB", { timeZone: "Africa/Cairo" }) : selection.requestedDate || "Not selected"}` : `Preferred date: ${selection.requestedDate}`}<br />{selection.travelers} travelers · {tier.label}</p><p>{guest.fullName}<br />{guest.email}<br />{guest.phone}</p><p>{roster.map(g => g.name).join(" · ")}</p>{canPay && quote && offer ? <><p>{offer.policy}</p><label>Payment amount<select value={selection.payment} onChange={e => change("payment", e.target.value as "full" | "deposit")}><option value="full">Full payment · {egp(quote.total)}</option>{offer.depositPercent ? <option value="deposit">Deposit {offer.depositPercent}% · {egp(quote.dueNow)}</option> : null}</select></label><fieldset className="pi-desert-payment-choice"><legend>How would you like to pay?</legend><label><input type="radio" name="desert-payment-choice" checked={paymentMethod === "paymob"} onChange={() => { setPaymentMethod("paymob"); setPaymentProof(null); }} />Pay online with Paymob · 2.5% fee</label>{paymobAmount ? <p>Trip due {egp(paymobAmount.basePiasters)} + 2.5% fee {egp(paymobAmount.feePiasters)} = <strong>{egp(paymobAmount.totalPiasters)}</strong></p> : null}<label><input type="radio" name="desert-payment-choice" checked={paymentMethod === "manual"} onChange={() => setPaymentMethod("manual")} />InstaPay / Vodafone Cash · upload receipt, no Paymob fee</label></fieldset>{paymentMethod === "manual" ? <PaymentProofStep totalEgp={quote.dueNow / 100} value={paymentProof} onChange={setPaymentProof} desertTripSlug={selection.slug} desertDepartureId={offer.departureId} desertOfferVersion={offer.version} /> : <p>Paymob checkout opens after your booking reference is created.</p>}</> : <p>{requestOnlyGroup ? "Your request is tied to this group date. The team confirms the selected room, available places and final price before payment." : "The team confirms your date, room, transport and final price before payment."}</p>}<PolicyAcceptance id="desert-policy" checked={guest.consent} onChange={value => setGuest({ ...guest, consent: value })} /></div></>}
  </fieldset>
    {error ? <p role="alert" className="pi-desert-error">{error}</p> : null}
    <div className="pi-desert-flow__actions">{step > 0 ? <Button variant="secondary" disabled={pending} onClick={() => move(step - 1)}>Back</Button> : null}<Button type="submit" disabled={pending || (step === 2 && !serviceAvailable) || (step === 0 && (noSiwaDates || noConfiguredDates || noDuneDates))}>{pending ? "Saving…" : noSiwaDates || noConfiguredDates || noDuneDates ? "No dates open" : step < 2 ? "Continue" : !serviceAvailable ? "Online requests unavailable" : canPay ? paymentMethod === "manual" ? "Submit booking & receipt" : "Continue to Paymob" : requestOnlyGroup ? "Send group booking request" : "Send inquiry"}</Button>{step === 2 && canPay ? <Button variant="secondary" disabled={pending} onClick={() => send(true)}>Send inquiry instead</Button> : null}</div>
  </form><aside className="pi-desert-flow__summary" aria-label="Price breakdown"><p className="pi-eyebrow">{quote ? "Approved offer / EGP" : groupOnly ? "Starting price / EGP" : "Indicative price / EGP"}</p><h2>Your journey breakdown</h2><dl>{lines.map((line, index) => <div key={index}><dt>{line.label}<br /><small>{line.quantity} × {egp(line.unitAmount)} / {line.unit}</small></dt><dd>{egp(line.amount)}</dd></div>)}<div><dt>{quote ? "Final total" : groupOnly ? "Starting total" : "Indicative total"}</dt><dd>{quote ? egp(quote.total) : total !== undefined ? `From ${egp(total)}` : "Confirmed with selected room"}</dd></div><div><dt>Due now</dt><dd>{quote ? egp(quote.dueNow) : "After date and room confirmation"}</dd></div>{quote ? <div><dt>Remaining balance</dt><dd>{egp(quote.remaining)}</dd></div> : null}</dl>{quoteError ? <p role="status">{quoteError}</p> : null}<p>{quote ? `Offer ${quote.version}. Availability and price are checked again securely when your booking is saved.` : groupOnly ? `From ${egp((journey.startingPrice ?? 0) * 100)} per traveler. Your selected room and occupancy set the final total; the team confirms it before payment.` : program?.earlyBirdEgp ? `Early-bird estimate ${egp(program.earlyBirdEgp * 100)} per traveler; regular ${egp(program.startingEgp * 100)} per traveler. The team confirms availability and final inclusions before payment.` : "The listed amount is a starting estimate. Availability and final inclusions are confirmed before payment."}</p><Link href={`/trips/${journey.slug}`}>View program & policies</Link></aside></div></div>;
}
