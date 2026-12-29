import { useState } from "react";
import { useRouter } from "next/navigation";
import { catalog, cartKey, dollars, readCart } from "../catalog.mjs";

export default function Buy({ id }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const product = catalog[id];
  function add(event) {
    event.preventDefault();
    const size = new FormData(event.currentTarget).get("size");
    const items = readCart();
    const item = items.find(i => i.id === id && i.size === size);
    if (item?.quantity === 99) return setError("Limit of 99 per size.");
    if (item) item.quantity++;
    else items.push({ id, size, quantity: 1 });
    try {
      localStorage.setItem(cartKey, JSON.stringify(items));
      router.push("/cart");
    } catch { setError("Please enable browser storage to add items."); }
  }
  return (
    <form onSubmit={add} className="ProductBuy">
      <p className="ProductPrice">{dollars(product.cents)}</p>
      <label>Size
        <select className="SizeSelect" name="size" required defaultValue="">
          <option value="" disabled>Select size</option>
          {product.sizes.map(size => <option key={size}>{size}</option>)}
        </select>
      </label>
      <button className="PurchaseButton">Add to Cart</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
