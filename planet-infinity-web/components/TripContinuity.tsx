import { ButtonLink } from "./Button";
import { Grid } from "./Grid";
import { SectionHeading } from "./SectionHeading";
import snapshot from "@/content/public-trip-snapshot.json";

/** Previously public trip names from the 25 November backup. Use only during a catalogue outage. */
export function TripContinuity() {
  return (
    <section aria-label="Previously listed trips" style={{ marginTop: "var(--pi-s5)" }}>
      <SectionHeading
        title="Previously listed trips"
        lede="Live dates and booking are temporarily unavailable for these trips. Contact us about a future departure."
        action={<ButtonLink href="/contact" variant="secondary">Contact us</ButtonLink>}
      />
      <Grid columns={3}>
        {snapshot.map((trip) => (
          <article key={trip.slug} className="card">
            <h3>{trip.title}</h3>
            <p>{trip.destination}</p>
          </article>
        ))}
      </Grid>
    </section>
  );
}
