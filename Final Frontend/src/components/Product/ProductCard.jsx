
import React from "react";
import "../../styles.css";

export default function ProductCard({ product, onAdd, onDetails }) {
  const handleAdd = () => {
    if (typeof onAdd === "function") onAdd(product);
  };

  const handleDetails = () => {
    if (typeof onDetails === "function") onDetails(product);
  };

  const imgSrc =
    product.image && product.image.startsWith("http")
      ? product.image
      : product.image
      ? product.image
      : "/images/placeholder.png";

  return (
    <div className="card">
      <div className="thumb">
        <img src={imgSrc} alt={product.name} />
      </div>
      <div className="title">{product.name}</div>
      <div className="meta">
        <span className="cat">{product.category}</span>
        <span className="price">
          Rs {product.price} <span className="per">/kg</span>
        </span>
      </div>
      <div className="actions">
        <button className="btn-add" onClick={handleAdd}>Add</button>
        <button className="btn-details" onClick={handleDetails}>Details</button>
      </div>
    </div>
  );
}
