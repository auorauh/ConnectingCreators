import { catalog, validItems } from "../catalog.mjs";

export function ready() {
  const e = process.env;
  return Boolean(e.CC_CHECKOUT_ENABLED === "true" && e.STRIPE_SECRET_KEY &&
    e.STRIPE_WEBHOOK_SECRET && e.TAPSTITCH_TOKEN && e.NEXT_PUBLIC_BASE_URL);
}

async function call(path, body, key) {
  const res = await fetch("https://openapi.tapstitch.com/v1/" + path, {
    method: body ? "POST" : "GET", cache: "no-store", redirect: "error",
    headers: {
      Authorization: "Bearer " + process.env.TAPSTITCH_TOKEN,
      "Content-Type": "application/json",
      ...(key ? {"Idempotency-Key":key} : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw Error("Tapstitch " + path.split("?")[0] + " " + res.status);
  return res.json();
}

export async function resolveLines(items, api = call) {
  if (!validItems(items)) throw Error("Invalid items");
  const variants = {};
  for (const id of new Set(items.map(i => i.id))) {
    const product = catalog[id];
    const {design} = await api("designs/" + product.design);
    if (design.id !== product.design || !design.catalog_product_id) throw Error("Check design");
    const result = await api("catalog/products/" + encodeURIComponent(design.catalog_product_id));
    variants[id] = result.product.variants.filter(v =>
      design.color_ids.includes(v.color.id) &&
      v.color.name.toLowerCase() === product.color.toLowerCase());
  }
  return items.map(i => {
    const matches = variants[i.id].filter(v => v.size === i.size);
    if (matches.length !== 1 || !matches[0].id) throw Error("Check size or color");
    return {design_id:catalog[i.id].design, catalog_variant_id:matches[0].id, quantity:i.quantity};
  });
}

export async function submitPaid(session, api = call) {
  if (session.metadata?.shop !== "cc-v1" || session.payment_status !== "paid" ||
      session.mode !== "payment" || session.livemode !== true) return;
  const items = JSON.parse(session.metadata.basket).map(([id,size,quantity]) => ({id,size,quantity}));
  if (!validItems(items) || session.currency !== "usd" ||
      session.amount_subtotal !== items.reduce((n,i) => n + catalog[i.id].cents*i.quantity,0))
    throw Error("Review amount");
  const external_id = "cc_" + session.payment_intent;
  if (!/^cc_pi_[a-zA-Z0-9]+$/.test(external_id)) throw Error("Missing payment");
  const existing = await api("orders?external_id=" + external_id);
  if (existing.orders.some(o => o.external_id === external_id)) return;
  const ship = session.collected_information?.shipping_details ?? session.shipping_details;
  const {country,state,city,postal_code:zip,line1:address1,line2} = ship.address;
  const [first_name,...rest] = ship.name.trim().split(/\s+/);
  const phone = session.customer_details.phone.replace(/[\s().-]/g,"");
  if (country !== "US" || !state || !zip || !city || !address1 || !first_name || !rest.length ||
      !/^\+[1-9]\d{1,14}$/.test(phone)) throw Error("Review shipping details");
  const line_items = await resolveLines(items, api);
  const destination = {country,state,city,zip};
  const {fulfillment_options} = await api("orders/shipping-options", {line_items, shipping_address:destination});
  const shipping = fulfillment_options.find(o => o.fulfillment_center === "international")
    ?.shipping_types.filter(s => s.shipping_cost.currency === "USD" && Number.isFinite(Number(s.shipping_cost.amount)))
    .sort((a,b) => Number(a.shipping_cost.amount) - Number(b.shipping_cost.amount))[0];
  if (!shipping?.id) throw Error("Review shipping options");
  const result = await api("orders", {
    external_id, line_items, fulfillment_center:"international", shipping_type_id:shipping.id,
    shipping_address:{...destination,first_name,last_name:rest.join(" "),phone,address1,
      ...(line2 ? {address2:line2} : {})},
  },external_id);
  if (!result.order?.id) throw Error("Order not acknowledged");
  if (result.address_validation) console.warn("Review Tapstitch address",external_id);
}
