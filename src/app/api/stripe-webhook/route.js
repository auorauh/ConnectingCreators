import Stripe from "stripe";
import {submitPaid} from "../tapstitch.mjs";

export async function POST(request) {
  const {STRIPE_SECRET_KEY,STRIPE_WEBHOOK_SECRET,TAPSTITCH_TOKEN} = process.env;
  if (!STRIPE_SECRET_KEY || !STRIPE_WEBHOOK_SECRET) return new Response(null,{status:503});
  let event;
  try {
    event = new Stripe(STRIPE_SECRET_KEY).webhooks.constructEvent(
      await request.text(),request.headers.get("stripe-signature"),STRIPE_WEBHOOK_SECRET);
  } catch { return new Response(null,{status:400}); }
  if (["checkout.session.completed","checkout.session.async_payment_succeeded"].includes(event.type)) {
    if (!TAPSTITCH_TOKEN) return new Response(null,{status:503});
    try { await submitPaid(event.data.object); }
    catch {
      console.error("Review fulfillment in Stripe",event.id);
      return new Response(null,{status:502});
    }
  }
  return Response.json({received:true});
}
