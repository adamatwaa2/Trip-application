import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import { getPaymobConfig } from "./config";
import { createPaymobIntention } from "./intention";

/** Uses the existing Paymob credentials and callback, with a DB-locked attempt. */
export async function createDesertCheckout(token: string, customer: { full_name: string; email: string; phone: string | null }, title: string) {
  const db = createServiceClient();
  const { data, error } = await db.rpc("claim_desert_paymob_checkout", { p_token: token });
  const attempt = data?.[0];
  if (error || !attempt) return { ok: false as const, error: "This payment needs a booking status check. Refresh your booking page or contact us." };
  const config = getPaymobConfig();
  if (attempt.checkout_url) {
    const url = new URL(attempt.checkout_url);
    if (url.origin !== new URL(config.baseUrl).origin || !url.searchParams.get("clientSecret") || !url.searchParams.get("publicKey")) return { ok: false as const, error: "The payment link needs review." };
    return { ok: true as const, checkoutUrl: url.href, publicKey: url.searchParams.get("publicKey")!, clientSecret: url.searchParams.get("clientSecret")! };
  }
  if (!attempt.claimed) return { ok: false as const, error: "Your payment attempt is being prepared or awaiting reconciliation. Please refresh shortly; do not start another payment." };
  const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");
  const amount = Math.round(Number(attempt.amount) * 100);
  if (!Number.isSafeInteger(amount) || amount <= 0 || !customer.phone) return { ok: false as const, error: "This booking needs review before payment." };
  const names = customer.full_name.trim().split(/\s+/);
  const methods = [config.cardIntegrationId, ...(config.walletIntegrationId ? [config.walletIntegrationId] : [])];
  try {
    const intention = await createPaymobIntention(config, { amount, currency: "EGP", paymentMethods: methods,
      item: { name: title.slice(0, 120), description: `Booking ${attempt.provider_reference}` },
      billingData: { firstName: names[0], lastName: names.slice(1).join(" ") || names[0], email: customer.email, phoneNumber: customer.phone },
      specialReference: attempt.provider_reference, notificationUrl: new URL("/api/payments/paymob/webhook", siteUrl).href, redirectionUrl: new URL("/payment/result", siteUrl).href });
    if (!intention.orderId) return { ok: false as const, error: "Paymob did not provide a verifiable order reference. This attempt needs review before payment." };
    const checkoutUrl = `${config.baseUrl}/unifiedcheckout/?publicKey=${encodeURIComponent(config.publicKey)}&clientSecret=${encodeURIComponent(intention.clientSecret)}`;
    const { error: saveError } = await db.from("payments").update({ provider_intention_id: intention.id, provider_order_id: intention.orderId, checkout_url: checkoutUrl })
      .eq("id", attempt.payment_id).eq("provider_reference", attempt.provider_reference);
    if (saveError) return { ok: false as const, error: "Payment is being reconciled. Do not pay again; contact us with your booking reference." };
    return { ok: true as const, checkoutUrl, publicKey: config.publicKey, clientSecret: intention.clientSecret };
  } catch {
    // A timed-out request may still have created an intention. Keep the claim for
    // reconciliation rather than risking another charge under a new reference.
    return { ok: false as const, error: "Paymob could not confirm checkout. This attempt is held for a status check; please contact us before retrying." };
  }
}
