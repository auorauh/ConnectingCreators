export const catalog = {
  diino: {
    name: "Diino × Connecting Creators Hoodie", color: "Dark Green",
    image: "/Assets/Shop/Diino/back.png", cents: 7500,
    sizes: ["S","M","L","XL","2XL"], design: "1574780583496826880",
  },
  pink: {
    name: "Connecting Creators × Pink Elephants T-Shirt", color: "Black",
    image: "/Assets/Shop/PinkElephants/front.png", cents: 5000,
    sizes: ["S","M","L","XL","2XL","3XL","4XL"], design: "1576565875958575104",
  },
};

export const cartKey = "cc-shop-v1";
export const dollars = cents => "$" + (cents / 100).toFixed(2);

export function validItems(items) {
  return Array.isArray(items) && items.length > 0 && items.length <= 12 &&
    items.every(i => i && typeof i.id === "string" && Object.hasOwn(catalog, i.id) &&
      catalog[i.id].sizes.includes(i.size) && Number.isInteger(i.quantity) &&
      i.quantity >= 1 && i.quantity <= 99) &&
    new Set(items.map(i => i.id + ":" + i.size)).size === items.length;
}

export function readCart() {
  try {
    const items = JSON.parse(localStorage.getItem(cartKey));
    if (validItems(items)) return items;
  } catch { /* Invalid or unavailable local storage. */ }
  return [];
}
