
import React from "react";
import ProductCard from "./ProductCard";

export default function ProductGrid({ products = [], onAdd, onDetails }) {
  return (
    <section>
      <h3 className="section">Products</h3>
      <div className="grid">
        {products.map((p) => (
          <ProductCard
            key={p._id}
            product={p}
            onAdd={onAdd}
            onDetails={onDetails}
          />
        ))}
      </div>
    </section>
  );
}
