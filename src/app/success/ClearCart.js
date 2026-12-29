"use client";
import {useEffect} from "react";
import {cartKey} from "../catalog.mjs";

export default function ClearCart() {
  useEffect(() => {
    const pending = JSON.parse(sessionStorage.getItem("cc-pending") || "null");
    if (pending && pending.id === new URLSearchParams(location.search).get("session_id")) {
      if (localStorage.getItem(cartKey) === JSON.stringify(pending.items)) localStorage.removeItem(cartKey);
      sessionStorage.removeItem("cc-pending");
    }
  }, []);
  return null;
}
