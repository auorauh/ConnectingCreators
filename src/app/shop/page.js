"use client";
import { useState } from "react";
import Buy from "./Buy";
import { catalog } from "../catalog.mjs";
import DiinoHoodie from "./DiinoHoodie";
import "./Shop.css";

function Shop() {
    const [selectedImage, setSelectedImage] = useState(catalog.pink.image);

    const thumbnails = [
      { src: catalog.pink.image, alt: "Black Pink Elephants tee, front" },
      { src: '/Assets/merch1.jpg', alt: 'Product view 1' },
      { src: '/Assets/Shop/PinkElephants/JNS01200_Afterlight.jpg', alt: 'Product view 2' },
      { src: '/Assets/Shop/PinkElephants/JNS01262_Afterlight.jpg', alt: 'Product view 3' },
      { src: '/Assets/Shop/PinkElephants/JNS01263_Afterlight.jpg', alt: 'Product view 4' },
      { src: '/Assets/Shop/PinkElephants/shirtmockup5.png', alt: 'Product view 5' },
    ];

  return (
        <div className="ShopPage">
      <div className="ShopHeader">
        <h1>Shop</h1>
        <p>Official Connecting Creators Store.</p>
      </div>

      <DiinoHoodie />

      <div className="ProductCard">
        <div className="ProductImage">
        <img
          className="MainProductImage"
          src={selectedImage}
          alt={thumbnails.find(t => t.src === selectedImage).alt}
        />

        <div className="ProductThumbnails">
          {thumbnails.map((thumb, index) => (
            <button type="button" aria-pressed={selectedImage === thumb.src}
              key={thumb.src}
              className={`Thumbnail ${selectedImage === thumb.src ? 'active' : ''}`}
              onClick={() => setSelectedImage(thumb.src)}
            >
              <img src={thumb.src} alt={thumb.alt} />
            </button>
          ))}
        </div>
      </div>

        <div className="ProductInfo">
          <div className="ProductCategory">Apparel</div>

          <h2>Connecting Creators
            <br/>
            x
            <br/>
            Pink Elephants</h2>

          <p className="ProductDescription">
            This is the first ever limited run Connecting Creators t-shirt in collaboration with Pink Elephants. Printed on a 7.5 oz heavyweight 100% cotton t shirt, Designed by Geo Falls. This shirt represents our tribe of creators from all backgrounds and mediums coming together to transforming their pain into beauty.
          </p>

          <Buy id="pink" />
        </div>
      </div>
    </div>
  );
}

export default Shop;
