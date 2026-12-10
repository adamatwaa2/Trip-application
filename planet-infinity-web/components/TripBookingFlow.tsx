"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  bookingSteps,
  STEP_LABELS,
  type BookingStep,
  type Trip,
} from "@/content/trips";
import { BookingConfirmation } from "./BookingConfirmation";
import { Button } from "./Button";
import { TripSelection, type SelectionState } from "./TripSelection";
import { submitPublicRequest, submitPublicTripBooking } from "@/app/actions/requests";
import { PolicyAcceptance } from "./PolicyAcceptance";
import {
  bookingFormAnswersComplete,
  bookingOptionLabel,
  bookingOptionPrice,
  type BookingFormAnswer,
} from "@/lib/booking-form";
import { TripCustomQuestions } from "./TripCustomQuestions";
import type { PaymentProofValue } from "./PaymentProofStep";
import { TripPaymentStep, type TripPaymentMethod } from "./TripPaymentStep";
import { trackMetaCustomEvent, trackMetaEvent } from "@/lib/meta-pixel";

/**
 * Trip checkout flow. Direct trips create a booking immediately; the rare
 * application/request paths continue to use the request inbox.
 *
 * The steps come from bookingSteps(trip), which is the single place the four
 * configurations are resolved:
 *
 *   selection off · seats off  →  details → guest → review → confirmation
 *   selection on  · seats off  →  details → selection → guest → review → …
 *   selection off · seats on   →  details → seats → guest → review → …
 *   selection on  · seats on   →  details → selection → seats → guest → …
 *
 * A step that does not apply is never rendered and never counted.
 */
export function TripBookingFlow({ trip, initialSelection }: { trip: Trip; initialSelection?: SelectionState }) {
  const steps = useMemo(() => {
    const configured = bookingSteps(trip);
    return initialSelection ? configured.filter((configuredStep) => configuredStep !== "selection") : configured;
  }, [trip, initialSelection]);
  const [stepIndex, setStepIndex] = useState(0);
  const [done, setDone] = useState(false);

  const [selection, setSelection] = useState<SelectionState>(() => initialSelection ?? {});
  const [guestEmail, setGuestEmail] = useState("");
  const [guests, setGuests] = useState<{ name: string; phone: string }[]>([]);
  const [guestNotes, setGuestNotes] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [customAnswers, setCustomAnswers] = useState<Record<string, BookingFormAnswer>>({});
  const [songRequest, setSongRequest] = useState("");
  const [paymentProof, setPaymentProof] = useState<PaymentProofValue | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<TripPaymentMethod>("paymob");
  const [agreed, setAgreed] = useState(false);
  const [whatsappOptIn, setWhatsappOptIn] = useState(false);
  const [requestNumber, setRequestNumber] = useState<string | undefined>();
  const [paymentToken, setPaymentToken] = useState<string | undefined>();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const checkoutTracked = useRef(false);

  const step = steps[stepIndex];
  const parsedGuestCount = Number(guestCount);
  const guestCountNumber = Number.isInteger(parsedGuestCount) && parsedGuestCount >= 1 && parsedGuestCount <= 80 ? parsedGuestCount : 0;
  const guestName = guests[0]?.name ?? "";
  const guestPhone = guests[0]?.phone ?? "";
  const [availabilityCheckAt] = useState(() => Date.now());
  const availableOptionGroups = useMemo(() => (trip.optionGroups ?? []).map((group) => group.kind === "date"
    ? { ...group, required: true, choices: group.choices.filter((choice) => Boolean(choice.scheduledAt) && Number.isFinite(Date.parse(choice.scheduledAt!)) && Date.parse(choice.scheduledAt!) > availabilityCheckAt) }
    : group), [trip.optionGroups, availabilityCheckAt]);
  const emptyRequiredDateGroup = availableOptionGroups.find((group) => group.kind === "date" && group.required !== false && !group.choices.some((choice) => !choice.soldOut));
  const hasDateOptions = (trip.optionGroups ?? []).some((group) => group.kind === "date");
  const noSingleFutureDeparture = !hasDateOptions
    && (!trip.scheduledAt || !Number.isFinite(Date.parse(trip.scheduledAt)) || Date.parse(trip.scheduledAt) <= availabilityCheckAt);
  const departureUnavailable = trip.bookingMode === "booking" && Boolean(emptyRequiredDateGroup || noSingleFutureDeparture);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [stepIndex]);

  useEffect(() => {
    if (checkoutTracked.current) return;
    checkoutTracked.current = true;
    trackMetaEvent("InitiateCheckout", {
      content_ids: [trip.id],
      content_name: trip.title,
      content_type: "product",
      currency: trip.currency,
      value: trip.priceEgp,
    });
  }, [trip.currency, trip.id, trip.priceEgp, trip.title]);

  function resizeGuestList(value: string) {
    setGuestCount(value);
    const enteredCount = Number(value);
    if (!Number.isInteger(enteredCount) || enteredCount < 1) {
      setGuests([]);
      setCustomAnswers((current) => Object.fromEntries(Object.entries(current).map(([fieldId, answer]) => {
        if (!answer || typeof answer !== "object" || Array.isArray(answer)) return [fieldId, answer];
        return [fieldId, {}];
      })));
      return;
    }

    const count = Math.min(80, enteredCount);
    setGuests((current) => Array.from({ length: count }, (_, index) => current[index] ?? { name: "", phone: "" }));
    setCustomAnswers((current) => Object.fromEntries(Object.entries(current).map(([fieldId, answer]) => {
      const field = (trip.bookingFormFields ?? []).find((item) => item.id === fieldId);
      if (field?.type === "quantity" && field.quantityUnit?.trim().toLowerCase() === "accommodation" && answer && typeof answer === "object" && !Array.isArray(answer)) {
        const selected = (field.options ?? []).find((option) => Number(answer[option.id]) > 0);
        const stillFits = selected && count >= (selected.minGuests ?? 1) && count <= (selected.maxGuests ?? 80);
        return [fieldId, stillFits && selected ? { [selected.id]: 1 } : {}];
      }
      if (!answer || typeof answer !== "object" || Array.isArray(answer)) return [fieldId, answer];
      return [fieldId, Object.fromEntries(Object.entries(answer).map(([optionId, quantity]) => [optionId, Math.min(count, Number(quantity) || 0)]))];
    })));
  }

  function updateGuest(index: number, patch: Partial<{ name: string; phone: string }>) {
    setGuests((current) => current.map((guest, guestIndex) => guestIndex === index ? { ...guest, ...patch } : guest));
  }

  /** Chosen labels, in the order the trip defines its groups. */
  const selectionLabels = useMemo(() => {
    if (!trip.tripSelectionEnabled || !availableOptionGroups.length) return [];
    return availableOptionGroups
      .map((group) => {
        const choice = group.choices.find((c) => c.id === selection[group.id]);
        return choice ? `${group.label}: ${choice.label}` : null;
      })
      .filter((label): label is string => label !== null);
  }, [trip.tripSelectionEnabled, availableOptionGroups, selection]);

  /** Base price plus any selected deltas. Undefined when no price is set. */
  const total = useMemo(() => {
    if (trip.priceEgp === undefined) return undefined;
    let sum = trip.priceEgp;
    availableOptionGroups.forEach((group) => {
      const choice = group.choices.find((c) => c.id === selection[group.id]);
      if (choice?.priceEgp !== undefined) sum = choice.priceEgp;
      if (choice?.priceDeltaEgp) sum += choice.priceDeltaEgp;
    });
    const guests = guestCountNumber || 1;
    return sum * guests + bookingOptionPrice(trip.bookingFormFields ?? [], customAnswers, guests);
  }, [trip, availableOptionGroups, selection, guestCountNumber, customAnswers]);

  function canContinue(current: BookingStep): boolean {
    if (current === "selection") {
      const required = availableOptionGroups.filter((g) => g.kind === "date" || g.required !== false);
      return required.every((g) => g.choices.some((choice) => choice.id === selection[g.id] && !choice.soldOut));
    }
    if (current === "custom") return guestCountNumber >= 1 && bookingFormAnswersComplete(trip.bookingFormFields ?? [], customAnswers, guestCountNumber);
    if (current === "payment") {
      return paymentMethod === "paymob" || (paymentMethod === "manual" && Boolean(paymentProof?.path));
    }
    if (current === "guest") {
      return guestCountNumber >= 1 && guests.length === guestCountNumber && guests.every((guest) => guest.name.trim().length >= 2 && guest.phone.trim().length >= 6) && guestEmail.trim() !== "" && agreed;
    }
    return true;
  }

  if (done) {
    return (
      <BookingConfirmation
        details={{
          tripTitle: trip.title,
          selections: selectionLabels,
          seats: undefined,
          guestName,
          guestEmail,
          guestPhone,
          guestCount: guestCountNumber,
          totalEgp: total,
          currency: trip.currency,
          mode: trip.bookingMode,
          requestNumber,
        }}
      />
    );
  }

  if (departureUnavailable) {
    return <section className="pi-flow__panel" role="status"><h1 className="pi-flow__title">No future departures are open</h1><p>The dates on this booking page have passed or were removed. Please contact the team or check back after new dates are published.</p><Link className="pi-btn pi-btn--secondary" href="/contact">Contact Planet Infinity</Link></section>;
  }

  function submitRequest() {
    setSubmitError(null);
    startTransition(async () => {
      const payload = {
        productId: trip.id,
        fullName: guestName,
        email: guestEmail,
        phone: guestPhone,
        termsAccepted: agreed,
        guestCount: guestCountNumber,
        notes: guestNotes,
        whatsappOptIn,
        selections: {
          bookingMode: trip.bookingMode,
          selections: selectionLabels,
          ...(trip.seatBookingEnabled ? { seatSelection: "after-full-payment" } : {}),
          guestCount: guestCountNumber,
          selected: selection,
          totalEgp: total ?? null,
          customAnswers,
          guestRoster: guests.map((guest) => ({ name: guest.name.trim(), phone: guest.phone.trim() })),
          customResponses: (trip.bookingFormFields ?? []).map((field) => ({
            id: field.id,
            label: field.label,
            answer: (() => {
              const answer = customAnswers[field.id];
              if (answer && typeof answer === "object" && !Array.isArray(answer)) {
                return (field.options ?? [])
                  .filter((option) => Number(answer[option.id]) > 0)
                  .map((option) => `${option.label} × ${answer[option.id]}`);
              }
              const ids = Array.isArray(answer) ? answer : typeof answer === "string" ? [answer] : [];
              return ids.length ? (field.options ?? []).filter((option) => ids.includes(option.id)).map(bookingOptionLabel) : answer ?? null;
            })(),
          })),
          ...(songRequest.trim() ? { songRequest: songRequest.trim() } : {}),
          preferredPaymentMethod: paymentMethod,
          paymentProof: paymentProof
            ? { method: paymentProof.method, path: paymentProof.path }
            : null,
        },
      };
      const result = trip.bookingMode === "booking"
        ? await submitPublicTripBooking(payload)
        : await submitPublicRequest({
            ...payload,
            requestType: "trip",
            externalSubjectId: trip.id,
            subjectSlug: trip.slug,
            subjectTitle: trip.title,
          });
      if (!result.ok) {
        setSubmitError(result.error);
        return;
      }
      const completedNumber = "bookingNumber" in result ? result.bookingNumber : result.requestNumber;
      if (trip.bookingMode === "booking" && paymentMethod === "paymob") {
        if ("paymentToken" in result && result.paymentToken) {
          setRequestNumber(completedNumber);
          setPaymentToken(result.paymentToken);
          return;
        }
        setSubmitError(`Booking ${completedNumber} was created, but secure payment could not open. Please contact us with this booking number.`);
        return;
      }
      const eventParameters = {
        content_ids: [trip.id],
        content_name: trip.title,
        content_type: "product",
        currency: trip.currency,
        value: total,
      };
      trackMetaEvent("Lead", eventParameters);
      trackMetaCustomEvent("BookingSubmitted", {
        ...eventParameters,
        booking_number: completedNumber,
      });
      setRequestNumber(completedNumber);
      setDone(true);
    });
  }

  return (
    <div className="pi-flow">
      <ol className="pi-flow__steps">
        {steps.map((s, index) => (
          <li
            key={s}
            className={[
              "pi-flow__step",
              index === stepIndex ? "pi-flow__step--current" : null,
              index < stepIndex ? "pi-flow__step--done" : null,
            ]
              .filter(Boolean)
              .join(" ")}
            aria-current={index === stepIndex ? "step" : undefined}
          >
            <span className="pi-flow__step-num">{index + 1}</span>
            {STEP_LABELS[s]}
          </li>
        ))}
      </ol>

      <div className="pi-flow__panel">
        {step === "selection" && trip.optionGroups ? (
          <>
            <h2 className="pi-flow__title">{STEP_LABELS.selection}</h2>
            {emptyRequiredDateGroup ? <p className="pi-flow__error" role="status">There are no upcoming dates open for this trip. Please check back or contact the team.</p> : null}
            <TripSelection
              groups={availableOptionGroups}
              value={selection}
              onChange={(groupId, choiceId) =>
                setSelection((prev) => ({ ...prev, [groupId]: choiceId }))
              }
            />
          </>
        ) : null}

        {step === "custom" && trip.bookingFormFields?.length ? (
          <>
            <h2 className="pi-flow__title">{STEP_LABELS.custom}</h2>
            <label className="pi-group-size" htmlFor="guestCountCustom">
              <span><strong>Your group size</strong><small>We will show every room type; only rooms that fit your group can be selected.</small></span>
              <input id="guestCountCustom" aria-label="Number of guests" type="number" min="1" max="80" value={guestCount} onChange={(e) => resizeGuestList(e.target.value)} />
            </label>
            <TripCustomQuestions
              fields={trip.bookingFormFields}
              answers={customAnswers}
              guestCount={guestCountNumber}
              basePrice={trip.priceEgp}
              onChange={(id, answer) => setCustomAnswers((current) => ({ ...current, [id]: answer }))}
            />
          </>
        ) : null}

        {step === "guest" ? (
          <>
            <h2 className="pi-flow__title">{STEP_LABELS.guest}</h2>
            <label htmlFor="guestNotes">Anything we should know? <span className="opt">(optional)</span></label>
            <textarea id="guestNotes" value={guestNotes} onChange={(e) => setGuestNotes(e.target.value)} />

            <label htmlFor="guestEmail">Email</label>
            <input
              id="guestEmail"
              type="email"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
            />

            {!trip.bookingFormFields?.length ? <><label htmlFor="guestCount">Number of guests</label><input id="guestCount" type="number" min="1" max="80" value={guestCount} onChange={(e) => resizeGuestList(e.target.value)} /></> : null}

            <section className="pi-guest-roster" aria-labelledby="guestRosterTitle">
              <div className="pi-guest-roster__head">
                <div><h3 id="guestRosterTitle">Guest details</h3><p>Enter one name and mobile number for every guest. One booking email is enough.</p></div>
                <span>{guestCountNumber} guest{guestCountNumber === 1 ? "" : "s"}</span>
              </div>
              <div className="pi-guest-roster__list">
                {guests.map((guest, index) => (
                  <fieldset className="pi-guest-card" key={index}>
                    <legend>{index === 0 ? "Primary guest" : `Guest ${index + 1}`}</legend>
                    <label htmlFor={`guestName-${index}`}>Full name</label>
                    <input id={`guestName-${index}`} type="text" value={guest.name} onChange={(event) => updateGuest(index, { name: event.target.value })} />
                    <label htmlFor={`guestPhone-${index}`}>Mobile / WhatsApp</label>
                    <input id={`guestPhone-${index}`} type="tel" value={guest.phone} onChange={(event) => updateGuest(index, { phone: event.target.value })} />
                  </fieldset>
                ))}
              </div>
            </section>

            {trip.songRequestEnabled ? (
              <section className="pi-song-request" aria-labelledby="songRequestLabel">
                <div className="pi-song-request__heading">
                  <span className="pi-song-request__icon" aria-hidden="true">♫</span>
                  <div>
                    <label id="songRequestLabel" htmlFor="songRequest">Add a song to the trip playlist <span className="opt">(optional)</span></label>
                    <p>Every song joins the shared playlist for the road.</p>
                  </div>
                </div>
                <input id="songRequest" value={songRequest} maxLength={180} placeholder="Song name, artist, or a link" onChange={(e) => setSongRequest(e.target.value)} />
              </section>
            ) : null}

            <label className="agree-row" htmlFor="whatsappOptIn">
              <input id="whatsappOptIn" type="checkbox" checked={whatsappOptIn} onChange={(e) => setWhatsappOptIn(e.target.checked)} />
              <span>Send only the final Booking Confirmation and its PDF to this number on WhatsApp.</span>
            </label>

            <PolicyAcceptance checked={agreed} onChange={setAgreed} />
          </>
        ) : null}

        {step === "payment" ? (
          <>
            <h2 className="pi-flow__title">{STEP_LABELS.payment}</h2>
            <TripPaymentStep
              tripId={trip.id}
              totalEgp={total}
              method={paymentMethod}
              proof={paymentProof}
              onMethodChange={(nextMethod) => {
                setSubmitError(null);
                setPaymentMethod(nextMethod);
                if (nextMethod === "paymob") setPaymentProof(null);
              }}
              onProofChange={setPaymentProof}
              paymentToken={paymentToken}
              paymobPending={isPending}
              paymobError={submitError}
              onStartPaymob={submitRequest}
            />
          </>
        ) : null}

        {step === "review" ? (
          <>
            <h2 className="pi-flow__title">{STEP_LABELS.review}</h2>
            <dl className="pi-review">
              <div>
                <dt>Trip</dt>
                <dd>{trip.title}</dd>
              </div>
              {selectionLabels.length > 0 ? (
                <div>
                  <dt>Your choices</dt>
                  <dd>{selectionLabels.join(" · ")}</dd>
                </div>
              ) : null}
              {trip.seatBookingEnabled ? <div><dt>Seat selection</dt><dd>It unlocks after full payment is recorded.</dd></div> : null}
              {(trip.bookingFormFields ?? []).length ? (
                <div>
                  <dt>Trip questions</dt>
                  <dd>{(trip.bookingFormFields ?? []).map((field) => {
                    const answer = customAnswers[field.id];
                    const ids = Array.isArray(answer) ? answer : typeof answer === "string" ? [answer] : [];
                    const quantities = answer && typeof answer === "object" && !Array.isArray(answer) ? answer : null;
                    const isAccommodation = field.type === "quantity" && field.quantityUnit?.trim().toLowerCase() === "accommodation";
                    const display = quantities
                      ? (field.options ?? []).filter((option) => Number(quantities[option.id]) > 0).map((option) => isAccommodation ? `${option.label} · ${guestCountNumber} guests` : `${option.label} × ${quantities[option.id]}`).join(", ") || "None"
                      : ids.length ? (field.options ?? []).filter((option) => ids.includes(option.id)).map(bookingOptionLabel).join(", ") : answer === true ? "Yes" : answer === false ? "No" : "—";
                    return `${field.label}: ${display}`;
                  }).join(" · ")}</dd>
                </div>
              ) : null}
              {songRequest ? <div><dt>Playlist song</dt><dd>{songRequest}</dd></div> : null}
              <div>
                <dt>Guests</dt>
                <dd>{guests.map((guest) => `${guest.name || "—"} · ${guest.phone || "—"}`).join(" | ")}</dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>
                  {guestEmail || "—"}
                  {guestPhone ? ` · ${guestPhone}` : ""}
                </dd>
              </div>
              <div>
                <dt>Total</dt>
                <dd>
                  {total !== undefined
                    ? `${total.toLocaleString("en-US")} ${trip.currency}`
                    : "Price not set"}
                </dd>
              </div>
              {paymentProof ? (
                <div>
                  <dt>Payment proof</dt>
                  <dd>{paymentProof.method === "instapay" ? "InstaPay" : "Vodafone Cash"} · {paymentProof.fileName}</dd>
                </div>
              ) : null}
            </dl>
            <p className="pi-flow__hint">
              {trip.bookingMode === "booking"
                ? paymentMethod === "paymob"
                  ? "Review your total above. The next step opens secure Paymob checkout with its 2.5% fee included."
                  : "The next step sends your booking and uploaded InstaPay / Vodafone Cash receipt for verification."
                : "This sends your application for review. No booking is created until our team accepts it."}
            </p>
          </>
        ) : null}
      </div>

      <div className="pi-flow__actions">
        {stepIndex > 0 ? (
          <Button variant="secondary" onClick={() => setStepIndex((i) => i - 1)}>
            Back
          </Button>
        ) : (
          <Link href={`/trips/${trip.slug}`} className="pi-btn pi-btn--secondary">
            Back to trip
          </Link>
        )}

        {stepIndex < steps.length - 1 ? (
          <Button
            disabled={!canContinue(step)}
            onClick={() => setStepIndex((i) => i + 1)}
          >
            Continue
          </Button>
        ) : step === "payment" && paymentMethod === "paymob" ? null : (
          <Button disabled={!canContinue(step) || isPending} onClick={submitRequest}>
            {isPending
              ? "Sending…"
              : trip.bookingMode === "booking"
                ? "Complete booking"
                : "Send for confirmation"}
          </Button>
        )}
      </div>
      {submitError ? <p className="pi-flow__error" role="alert">{submitError}</p> : null}
    </div>
  );
}
