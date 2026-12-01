import { squareClient, taxableOrderAmounts } from "../_shared/square.mjs";

const origin = "https://bakersdawgs.com";
const locationId = "LSTDNX5JSEBE1";
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "apikey, authorization, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers });
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
class CheckoutError extends Error {}

async function database(path: string, method = "GET", body?: unknown) {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const result = await fetch(Deno.env.get("SUPABASE_URL") + "/rest/v1/" + path, {
    method,
    headers: {
      apikey: key, Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      Prefer: "return=representation,resolution=ignore-duplicates",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!result.ok) throw new Error("Order database returned HTTP " + result.status);
  return result.json();
}

function field(value: unknown, limit: number) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

type MenuItem = { item_name: string; category: string; price: number; available: boolean };
type CartLine = { name: string; options?: string; notes?: string; addChili?: boolean };

async function priceOrder(order: Record<string, unknown>) {
  const customerName = field(order.customer_name, 70);
  const phone = field(order.phone, 20);
  const pickup = field(order.pickup_time, 80);
  if (!customerName || phone.replace(/\D/g, "").length < 10 || !pickup ||
      !Array.isArray(order.items) || !order.items.length || order.items.length > 100) {
    throw new CheckoutError("Check your contact information and cart.");
  }
  const [[settings], menu] = await Promise.all([
    database("restaurant_settings?id=eq.1&select=ordering_open"),
    database("menu_items?select=item_name,category,price,available"),
  ]);
  if (settings?.ordering_open !== true) throw new CheckoutError("Online ordering is paused.");
  const catalog = new Map<string, MenuItem>(
    (menu as MenuItem[]).filter(item => item.category.trim().toLowerCase() !== "archived")
      .map(item => [item.item_name, item]),
  );
  let subtotalCents = 0;
  const items = (order.items as CartLine[]).map(line => {
    const name = field(line?.name, 120);
    const isCan = /^(Mountain Dew|Pepsi|Diet Pepsi) \(12 oz can\)$/.test(name);
    const catalogName = name === "Carolina Classic Hot Dawg" ? "Carolina Classic" : name;
    const item = catalog.get(catalogName) ?? (isCan ? catalog.get("12 oz can") : undefined);
    if (!item || item.available === false || (isCan && catalog.get("12 oz can")?.available === false)) {
      throw new CheckoutError("An item is unavailable. Refresh the menu and check your cart.");
    }
    const cents = Math.round(Number(item.price) * 100);
    if (!Number.isSafeInteger(cents) || cents <= 0) throw new CheckoutError("An item has an invalid price.");
    const price = cents + (line.addChili === true ? 50 : 0);
    subtotalCents += price;
    return { name, price: price / 100, options: field(line.options, 400), notes: field(line.notes, 300) };
  });
  return {
    snapshot: { customer_name: customerName, phone, pickup_time: pickup, notes: field(order.notes, 400), items },
    ...taxableOrderAmounts(subtotalCents),
  };
}

async function receiveSquarePayment(req: Request, square: ReturnType<typeof squareClient>) {
  const [configuration] = await database("square_webhook_configuration?id=eq.true&select=signature_key");
  const key = configuration?.signature_key || Deno.env.get("SQUARE_WEBHOOK_SIGNATURE_KEY");
  if (!key) return reply({ error: "Webhook is not configured" }, 503);
  const raw = await req.text();
  const url = Deno.env.get("SUPABASE_URL") + "/functions/v1/square-checkout";
  const encoder = new TextEncoder();
  const hmac = await crypto.subtle.importKey("raw", encoder.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  let signature: Uint8Array;
  try {
    signature = Uint8Array.from(atob(req.headers.get("x-square-hmacsha256-signature") || ""), c => c.charCodeAt(0));
  } catch {
    return reply({ error: "Invalid signature" }, 401);
  }
  if (!await crypto.subtle.verify("HMAC", hmac, signature, encoder.encode(url + raw))) {
    return reply({ error: "Invalid signature" }, 401);
  }
  const event = JSON.parse(raw);
  const payment = event.data?.object?.payment;
  if (!["payment.created", "payment.updated"].includes(event.type) ||
      payment?.status !== "COMPLETED" || !payment.order_id || !payment.id) {
    return reply({ received: true });
  }
  const [attempt] = await database("square_checkout_attempts?square_order_id=eq." + encodeURIComponent(payment.order_id));
  if (!attempt || attempt.completed_at) return reply({ received: true });
  if (await square.verifyPayment({paymentId: payment.id, squareOrderId: attempt.square_order_id, totalCents: attempt.total_cents})) {
    await completeCheckout(attempt.order_id, attempt.square_order_id, payment.id);
  }
  return reply({ received: true });
}

async function completeCheckout(orderId: string, squareOrderId: string, paymentId: string) {
  return database("rpc/complete_square_checkout", "POST", {
    p_order_id: orderId, p_square_order_id: squareOrderId, p_payment_id: paymentId,
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  try {
    const token = Deno.env.get("SQUARE_ACCESS_TOKEN") || Deno.env.get("SQUARE_ACCESS_TOKENS");
    const square = squareClient({ accessToken: token?.trim(), locationId });
    if (req.headers.has("x-square-hmacsha256-signature")) return await receiveSquarePayment(req, square);
    const input = await req.json();
    const id = input.id;
    if (typeof id !== "string" || !uuid.test(id)) return reply({ error: "Invalid checkout" }, 400);
    const query = "square_checkout_attempts?order_id=eq." + id;
    let [attempt] = await database(query);

    if (input.action === "start") {
      if (!attempt) {
        const order = await priceOrder(input.order ?? {});
        if (input.expectedTotalCents !== order.totalCents) {
          return reply({ error: "The total changed. Refresh the menu and review your order." }, 409);
        }
        await database("square_checkout_attempts", "POST", {
          order_id: id, order_snapshot: { ...order.snapshot, subtotal_cents: order.subtotalCents },
          total_cents: order.totalCents, square_location_id: locationId,
        });
        [attempt] = await database(query);
      }
      if (attempt.completed_at) return reply({ error: "This order has already been paid." }, 409);
      if (!attempt.checkout_url) {
        const checkout = await square.createCheckout({
          orderId: id, subtotalCents: attempt.order_snapshot.subtotal_cents,
          redirectUrl: origin + "/?square_order=" + id,
        });
        [attempt] = await database(query, "PATCH", {
          square_order_id: checkout.squareOrderId, checkout_url: checkout.checkoutUrl,
        });
      }
      return reply({ checkoutUrl: attempt.checkout_url });
    }

    if (input.action !== "confirm" || !attempt?.square_order_id) return reply({ error: "Checkout not found" }, 404);
    if (attempt.completed_at) return reply({ paid: true, orderId: id });
    const paymentIds = await square.getOrderPaymentIds(attempt.square_order_id);
    for (const paymentId of paymentIds) {
      if (await square.verifyPayment({ paymentId, squareOrderId: attempt.square_order_id, totalCents: attempt.total_cents })) {
        await completeCheckout(id, attempt.square_order_id, paymentId);
        return reply({ paid: true, orderId: id });
      }
    }
    return reply({ paid: false });
  } catch (error) {
    if (error instanceof CheckoutError) return reply({ error: error.message }, 409);
    console.error("Square checkout request failed", error instanceof Error ? error.message : "Unknown error");
    return reply({ error: "Checkout is temporarily unavailable." }, 503);
  }
});
