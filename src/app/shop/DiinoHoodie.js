import Buy from "./Buy";
import Image from "next/image";
import { useState } from "react";

const views = {
  back: "Back of the dark green Diino hoodie with a red and white portrait graphic",
  front: "Front of the dark green hoodie with Connecting Creators lettering",
};

export default function DiinoHoodie() {
  const [side, setSide] = useState("back");

  return (
    <article className="ProductCard Diino" id="diino" aria-labelledby="diino-title">
      <div className="ProductImage">
        <div className="DiinoPhoto">
          <Image src={`/Assets/Shop/Diino/${side}.png`} alt={views[side]}
            fill sizes="(max-width: 900px) 95vw, 560px" loading="eager" />
        </div>
        <div className="DiinoViews" role="group" aria-label="Hoodie views">
          {Object.keys(views).map(view => (
            <button key={view} type="button" aria-pressed={side === view}
              onClick={() => setSide(view)}>
              <Image src={`/Assets/Shop/Diino/${view}.png`} alt="" width={44} height={44} />
              {view === "front" ? "Front" : "Back"}
            </button>
          ))}
        </div>
      </div>
      <div className="ProductInfo">
        <div className="ProductCategory">Hoodie</div>
        <h2 id="diino-title">Diino × Connecting Creators</h2>
        <p className="ProductDescription">A dark green pullover with Connecting Creators lettering across the chest and a full-size Diino portrait on the back.</p>
        <p className="DiinoColor">Dark Green</p>
        <Buy id="diino" />
      </div>
    </article>
  );
}
