"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { catalog, cartKey, dollars, readCart } from "../catalog.mjs";
import "./Cart.css";

export default function Cart() {
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    function refresh() { setItems(readCart()); }
    refresh();
    window.addEventListener("storage", refresh);
    fetch("/api/create-checkout-session").then(r => r.json()).then(data => setReady(data.ready)).catch(() => setReady(false));
    return () => window.removeEventListener("storage", refresh);
  }, []);
  function change(index, quantity) {
    const next = items.map((i,n) => n === index ? {...i,quantity} : i).filter(i => i.quantity);
    localStorage.setItem(cartKey, JSON.stringify(next));
    setItems(next);
  }
  async function checkout() {
    setBusy(true);
    try {
      const response = await fetch("/api/create-checkout-session", {
        method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({items})
      });
      const data = await response.json();
      if (!response.ok || !data.url) throw Error();
      sessionStorage.setItem("cc-pending", JSON.stringify({id:data.id, items}));
      window.location.assign(data.url);
    } catch {
      setError("Checkout is unavailable. Your items are still in your cart.");
      setBusy(false);
    }
  }
  if (!items) return <p>Loading cart…</p>;
  return <main className="cart-page">
    <section className="cart-items">
      <h2>Your Cart</h2>
      {!items.length && <p>Your cart is empty.</p>}
      {items.map(({id,size,quantity}, index) => {
        const product = catalog[id];
        return <div className="cart-item" key={id + size}>
          <Image src={product.image} width={110} height={110} alt="" unoptimized />
          <div className="cart-info">
            <h3>{product.name}</h3>
            <p>{product.color} · {size} · {dollars(product.cents)}</p>
            <div className="quantity">
              <button disabled={busy || quantity === 1} aria-label="Decrease quantity" onClick={() => change(index,quantity-1)}>−</button>
              <span>{quantity}</span>
              <button disabled={busy || quantity === 99} aria-label="Increase quantity" onClick={() => change(index,quantity+1)}>+</button>
            </div>
          </div>
          <div className="cart-right">
            <h3>{dollars(product.cents * quantity)}</h3>
            <button disabled={busy} className="remove" onClick={() => change(index,0)}>Remove</button>
          </div>
        </div>;
      })}
      <Link href="/shop">← Continue shopping</Link>
    </section>
    {items.length > 0 && <section className="summary">
      <h2>Order Summary</h2>
      <div className="summary-row total">Subtotal
        <span>{dollars(items.reduce((sum,i) => sum + catalog[i.id].cents * i.quantity,0))}</span>
      </div>
      <button className="checkout" disabled={!ready || busy} onClick={checkout}>
        {busy ? "Redirecting…" : ready ? "Checkout" : "Checkout coming soon"}
      </button>
      {error && <p role="alert">{error}</p>}
    </section>}
  </main>;
}
