import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminCatalogForm } from "@/components/AdminCatalogForm";
import { AdminShell } from "@/components/AdminShell";
import { getProduct } from "@/lib/admin-operations";
import { requireAdmin } from "@/lib/admin";
import { InternalEventDocuments } from "@/components/InternalEventDocuments";
import { AdminDesertOffer } from "@/components/AdminDesertOffer";
import { findDesertJourney } from "@/content/desert-journeys";
import type { DesertOffer } from "@/lib/desert-pricing";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Edit admin trip" };

export default async function AdminTripEditPage({ params }: Props) {
  const profile = await requireAdmin();
  const { id } = await params;
  const item = await getProduct("trips", id);
  if (!item) notFound();

  return (
    <AdminShell profile={profile} current="/admin/trips">
      <header className="pi-admin-page-head pi-admin-detail-head">
        <div>
          <p className="pi-admin-kicker">Edit trip</p>
          <h1>{item.title}</h1>
          <p>Changes update the public trip after you save them.</p>
        </div>
        <Link href="/admin/trips">Back to trips</Link>
      </header>

      <InternalEventDocuments eventId={id} kind="trips" />
      {findDesertJourney(item.slug) ? <AdminDesertOffer tripId={id} slug={item.slug} offers={((item.media as unknown as { desertOffers?: DesertOffer[] })?.desertOffers ?? [])} /> : null}
      <section className="pi-admin-section">
        <AdminCatalogForm kind="trips" item={item} />
      </section>
    </AdminShell>
  );
}
