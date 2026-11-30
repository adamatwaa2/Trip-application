import type { NextRequest } from "next/server";
import { getPaymobConfig } from "@/lib/paymob/config";
import { verifyPaymobTransactionHmac } from "@/lib/paymob/hmac";
import { createServiceClient } from "@/lib/supabase/service";

type UnknownRecord = Record<string, unknown>;

function record(value: unknown): UnknownRecord {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as UnknownRecord)
    : {};
}

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 1_000_000) return new Response("Payload too large", { status: 413 });

  // Also bound chunked requests: Content-Length is optional and untrusted.
  const reader = request.body?.getReader();
  if (!reader) return new Response("Invalid payload", { status: 400 });
  let raw = "";
  let bytes = 0;
  const decoder = new TextDecoder();
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > 1_000_000) { await reader.cancel(); return new Response("Payload too large", { status: 413 }); }
      raw += decoder.decode(chunk.value, { stream: true });
    }
    raw += decoder.decode();
  } catch { return new Response("Invalid payload", { status: 400 }); }
  finally { reader.releaseLock(); }
  let body: UnknownRecord | null = null;
  try { body = JSON.parse(raw) as UnknownRecord; } catch { /* handled below */ }
  const object = record(body?.obj);
  const receivedHmac = request.nextUrl.searchParams.get("hmac") || "";
  if (!body || !Object.keys(object).length) return new Response("Invalid payload", { status: 400 });

  let config: ReturnType<typeof getPaymobConfig>;
  try {
    config = getPaymobConfig();
  } catch {
    return new Response("Payment service unavailable", { status: 503 });
  }
  if (!verifyPaymobTransactionHmac(object, receivedHmac, config.hmacSecret)) {
    return new Response("Invalid signature", { status: 401 });
  }

  const enabledIntegrationIds = [config.cardIntegrationId, config.walletIntegrationId]
    .filter((value): value is number => value !== null);
  if (!enabledIntegrationIds.includes(Number(object.integration_id))) {
    return new Response("Ignored integration", { status: 202 });
  }
  // Authorizations and reversals are not new captured money. They must never
  // turn an unpaid booking into a paid one through a successful flag alone.
  if (object.is_refunded === true || object.is_voided === true || object.is_refund === true || object.is_void === true
    || (object.is_auth === true && object.is_capture !== true)
    || (object.success === true && object.is_standalone_payment !== true && object.is_capture !== true)) {
    return new Response("No new captured payment", { status: 202 });
  }

  const order = record(object.order);
  const transactionId = String(object.id || "");
  const orderId = String(order.id || "");
  const merchantReference = String(order.merchant_order_id || order.special_reference || "");
  const piasters = Number(object.amount_cents);
  const amount = piasters / 100;
  const currency = String(object.currency || "");
  if (!transactionId || !orderId || !Number.isSafeInteger(piasters) || amount <= 0) {
    return new Response("Invalid transaction", { status: 400 });
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("process_paymob_transaction", {
    p_transaction_id: transactionId,
    p_order_id: orderId,
    p_merchant_reference: merchantReference || null,
    p_amount: amount,
    p_currency: currency,
    p_success: object.success === true,
    p_pending: object.pending === true,
    p_payload: body,
  });
  if (error) return new Response("Processing failed", { status: 500 });
  if (data === "ignored" || data === "retry") return new Response("Payment attempt not ready", { status: 503 });
  if (data === "rejected") return new Response("Transaction mismatch", { status: 422 });
  return new Response("OK", { status: 200 });
}
