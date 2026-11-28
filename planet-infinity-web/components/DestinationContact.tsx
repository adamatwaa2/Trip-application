import { ButtonLink } from "./Button";
import { getSiteCopy } from "@/lib/site-copy";

type Props = { destination: string; program?: string };

export async function DestinationContact({ destination, program }: Props) {
  const { contact_whatsapp } = await getSiteCopy();
  const phone = contact_whatsapp.replace(/[\s().-]/g, "").replace(/^\+|^00/, "");
  if (!/^[1-9]\d{7,14}$/.test(phone)) {
    return <ButtonLink href="/contact" variant="secondary">Contact us</ButtonLink>;
  }

  const trip = program ? `${program} in ${destination}` : `trips in ${destination}`;
  const message = encodeURIComponent(`Hi Planet Infinity! I’d like to ask about ${trip}.`);

  return (
    <a
      href={`https://wa.me/${phone}?text=${message}`}
      className="pi-btn pi-btn--secondary pi-country-contact"
      aria-label={`Contact us on WhatsApp about ${trip}`}
    >
      Contact us on WhatsApp
    </a>
  );
}
