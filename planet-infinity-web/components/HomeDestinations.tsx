import Link from "next/link";
import Image from "next/image";
import { Container } from "./Container";
import { DESTINATIONS } from "@/content/travel-catalog";
import "@/app/travel-catalog.css";

export function HomeDestinations() {
  return (
    <section className="pi-destination-strip" aria-labelledby="home-destinations-title">
      <Container>
        <div className="pi-destination-strip__heading">
          <h2 id="home-destinations-title">Destinations</h2>
          <Link href="/destinations" prefetch={false}>See all destinations <span aria-hidden="true">↗</span></Link>
        </div>
        <ul>
          {DESTINATIONS.map((destination) => (
            <li key={destination.slug}>
              <Link className={`pi-country-${destination.slug}`} href={`/destinations/${destination.slug}`} prefetch={false}>
                <Image src={`/images/travel/${destination.slug}-mini.webp`} alt="" width={48} height={48} unoptimized />
                <span><small>Planet Infinity</small><strong>{destination.name}</strong></span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
