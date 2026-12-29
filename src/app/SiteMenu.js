"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./SiteMenu.module.css";

export default function SiteMenu() {
  const menu = useRef(null);
  const close = () => menu.current.close();

  return (
    <>
      <button type="button" className={styles.toggle} aria-label="Open navigation menu"
        aria-haspopup="dialog" onClick={() => menu.current.showModal()}>
        <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" d="M4 5h16M4 12h16M4 19h16" />
        </svg>
      </button>
      <dialog ref={menu} className={styles.panel} aria-label="Site navigation"
        onClick={event => { if (event.target === event.currentTarget) close(); }}>
        <Image unoptimized className={styles.logo} src="/Assets/Icon.PNG" alt="" width={70} height={70} />
        <nav aria-label="Main">
          <Link href="/#home" onClick={close}>Home</Link>
          <Link href="/#events" onClick={close}>Events</Link>
          <Link href="/shop" onClick={close} className={styles.shop}>Shop</Link>
          <Link href="/#contact" onClick={close}>Contact</Link>
        </nav>
        <button type="button" className={styles.close} onClick={close}>
          <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" d="M5 5l14 14M19 5L5 19" />
          </svg>
          Close
        </button>
      </dialog>
    </>
  );
}
