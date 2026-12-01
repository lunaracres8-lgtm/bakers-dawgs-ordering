// Caldwell County sales tax is rounded once for the taxable order subtotal.
export function taxableOrderAmounts(subtotalCents) {
  if (!Number.isSafeInteger(subtotalCents) || subtotalCents < 0) {
    throw new Error("Order subtotal must be nonnegative whole cents");
  }
  const taxCents = Number((BigInt(subtotalCents) * 675n + 5000n) / 10000n);
  const totalCents = subtotalCents + taxCents;
  if (!Number.isSafeInteger(totalCents)) throw new Error("Order total is too large");
  return { subtotalCents, taxCents, totalCents };
}

// Server-only Square API calls. Callers supply order totals calculated from the menu.
export function squareClient({ accessToken, locationId, sandbox = false, fetcher = fetch }) {
  if (!accessToken || !locationId) throw new Error("Square authorization is missing");
  const origin = sandbox ? "https://connect.squareupsandbox.com" : "https://connect.squareup.com";

  async function request(path, body) {
    const response = await fetcher(origin + path, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: "Bearer " + accessToken,
        "Square-Version": "2026-11-18",
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) throw new Error("Square API returned HTTP " + response.status);
    return response.json();
  }

  return {
    async createCheckout({ orderId, subtotalCents, redirectUrl }) {
      const { totalCents } = taxableOrderAmounts(subtotalCents);
      if (!Number.isSafeInteger(totalCents) || totalCents <= 0) {
        throw new Error("Checkout total must be positive whole cents");
      }
      const result = await request("/v2/online-checkout/payment-links", {
        idempotency_key: orderId,
        order: {
          location_id: locationId,
          reference_id: orderId,
          line_items: [{
            name: "Pickup order",
            quantity: "1",
            base_price_money: { amount: totalCents, currency: "USD" },
          }],
        },
        checkout_options: { redirect_url: redirectUrl, allow_tipping: false },
      });
      const link = result.payment_link;
      if (!link?.order_id || !link?.url) throw new Error("Square returned an incomplete checkout");
      return { squareOrderId: link.order_id, checkoutUrl: link.url };
    },

    async getOrderPaymentIds(squareOrderId) {
      const { order } = await request("/v2/orders/" + encodeURIComponent(squareOrderId));
      return (order?.tenders ?? []).map(tender => tender.payment_id || tender.id).filter(Boolean);
    },

    async verifyPayment({ paymentId, squareOrderId, totalCents }) {
      const { payment } = await request("/v2/payments/" + encodeURIComponent(paymentId));
      if (payment?.id !== paymentId ||
          payment.status !== "COMPLETED" ||
          payment.location_id !== locationId ||
          payment.order_id !== squareOrderId ||
          payment.amount_money?.amount !== totalCents ||
          payment.amount_money.currency !== "USD") {
        return null;
      }
      return payment;
    },
  };
}
