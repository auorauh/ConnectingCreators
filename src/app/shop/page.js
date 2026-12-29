"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { catalog, dollars, readCart } from "../catalog.mjs";
import Buy from "./Buy";
import "./Shop.css";

const pink = "/Assets/Shop/PinkElephants/";
const photos = [
  [pink+"JNS01263_Afterlight.jpg", "Pink Elephants tee at the crosswalk", "50% 56%"],
  [pink+"JNS01200_Afterlight.jpg", "Pink Elephants graphic against a brick wall", "50% 69%"],
  [pink+"JNS01262_Afterlight.jpg", "Crossing the street in the graphic tee", "50% 63%"],
];
const pieces = {
  diino: {
    title: "Diino x Connecting Creators", type: "Hoodie",
    description: "Dark green pullover with Connecting Creators lettering across the chest and a full-size Diino portrait on the back.",
    views: [[catalog.diino.image,"Back graphic"],["/Assets/Shop/Diino/front.png","Chest lettering"]],
  },
  pink: {
    title: catalog.pink.name, type: "T-shirt",
    description: "Our first limited-run collaboration with Pink Elephants. Artwork by Geo Falls, printed on a 7.5 oz heavyweight cotton tee.",
    views: [[catalog.pink.image,"Front graphic"],["/Assets/merch1.jpg","Tee worn outside"],photos[1],photos[2],photos[0],[pink+"shirtmockup5.png","Collaboration artwork"]],
  },
};

function Banner() {
  const [index, setIndex] = useState(0);
  const [src, alt, position] = photos[index];
  return <section className="ccBanner" aria-label="Lookbook">
    <Image src={src} alt={alt} fill sizes="100vw" loading="eager" style={{objectPosition:position}} />
    <h1>SHOP<span aria-hidden="true"/></h1>
    <div className="ccSlides">
      <button aria-label="Previous photo" onClick={()=>setIndex((index+photos.length-1)%photos.length)}>←</button>
      <span aria-live="polite">0{index+1} / 03</span>
      <button aria-label="Next photo" onClick={()=>setIndex((index+1)%photos.length)}>→</button>
    </div>
  </section>;
}

function Piece({id}) {
  const dialog = useRef(null);
  const [view, setView] = useState(0);
  const {title,type,views,description} = pieces[id];
  const {image,color,cents} = catalog[id];
  return <article id={id}>
    <button className="ccCard" aria-haspopup="dialog" onClick={()=>{setView(0);dialog.current.showModal();}}>
      <span className="ccPhoto">
        <Image src={image} alt={type+" in "+color} fill sizes="(max-width: 600px) 94vw, 47vw" loading="eager" />
        <span className="ccPlus" aria-hidden="true">+</span>
      </span>
      <span className="ccCaption"><strong>{title}</strong><span>{dollars(cents)}</span></span>
      <span className="ccColor"><i style={{background:id==="diino"?"#38634c":"#151515"}}/>{type} / {color}</span>
    </button>
    <dialog ref={dialog} aria-label={title} className="ccDetail" onClick={e=>{if(e.target===e.currentTarget)dialog.current.close();}}>
      <div className="ccInside">
        <button className="ccClose" aria-label="Close product" onClick={()=>dialog.current.close()}>×</button>
        <div>
          <div className="ccMain"><Image src={views[view][0]} alt={views[view][1]} fill sizes="(max-width: 720px) 90vw, 480px" /></div>
          <div className="ccThumbs">{views.map(([src,alt],n)=>
            <button key={src} aria-pressed={n===view} onClick={()=>setView(n)}><Image src={src} alt={alt} width={66} height={66}/></button>)}</div>
        </div>
        <div className="ccInfo">
          <span>{type} / {color}</span>
          <h2>{title}</h2>
          <p>{description}</p>
          <Buy id={id}/>
        </div>
      </div>
    </dialog>
  </article>;
}

export default function Shop() {
  const [count,setCount] = useState(0);
  useEffect(()=>{
    const refresh=()=>setCount(readCart().reduce((sum,i)=>sum+i.quantity,0));
    refresh();
    window.addEventListener("pageshow",refresh);
    window.addEventListener("storage",refresh);
    return ()=>{window.removeEventListener("pageshow",refresh);window.removeEventListener("storage",refresh);};
  },[]);
  return <main className="ccShop">
    <header>
      <Link href="/cart" className="ccBag" aria-label={`Cart, ${count} items`}>
        <svg width="22" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 7h16l1 15H3zM8 10V6a4 4 0 0 1 8 0v4"/></svg>
        ({count})
      </Link>
      <Link href="/" className="ccBrand">Connecting Creators</Link>
    </header>
    <Banner/>
    <section className="ccCollection" aria-label="Collection">
      <div className="ccRule"><h2>All products <sup>02</sup></h2><span>USD</span></div>
      <div className="ccGrid"><Piece id="diino"/><Piece id="pink"/></div>
    </section>
    <footer><Link href="/">← Connecting Creators</Link><a href="https://www.instagram.com/connectingcreators/">Instagram ↗</a></footer>
  </main>;
}
