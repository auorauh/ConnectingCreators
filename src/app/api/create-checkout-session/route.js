import Stripe from "stripe";
import { catalog, validItems } from "../../catalog.mjs";
import { ready, resolveLines } from "../tapstitch.mjs";

export function GET() {
  return Response.json({ready:ready()}, {headers:{"Cache-Control":"no-store"}});
}

export async function POST(request) {
  const {items} = await request.json().catch(() => null) ?? {};
  if (!validItems(items)) return Response.json({error:"Invalid cart"}, {status:400});
  if (!ready()) return Response.json({error:"Checkout unavailable"}, {status:503});
  try {
    const base = new URL(process.env.NEXT_PUBLIC_BASE_URL).origin;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    await resolveLines(items);
    const session = await stripe.checkout.sessions.create({
      mode:"payment",
      line_items:items.map(({id,size,quantity}) => ({
        quantity, price_data:{
          currency:"usd", unit_amount:catalog[id].cents,
          product_data:{name:catalog[id].name, description:catalog[id].color + " · " + size,
            images:[base + catalog[id].image]},
        },
      })),
      metadata:{shop:"cc-v1", basket:JSON.stringify(items.map(i => [i.id,i.size,i.quantity]))},
      shipping_address_collection:{allowed_countries:["US"]},
      phone_number_collection:{enabled:true},
      success_url:base + "/success?session_id={CHECKOUT_SESSION_ID}",
      cancel_url:base + "/cart",
    });
    return Response.json({url:session.url,id:session.id});
  } catch {
    return Response.json({error:"Check product availability or checkout configuration"},{status:502});
  }
}
