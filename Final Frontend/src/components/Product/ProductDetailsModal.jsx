
import React, { useEffect, useState } from "react";
import { fetchProduct, addToCart } from "../api";

export default function ProductDetailsModal({ open, productId, onClose, userId = "user1" }) {
  const [loading, setLoading] = useState(false);
  const [p, setP] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open || !productId) return;
    let ignore = false;

    (async () => {
      try {
        setErr("");
        setLoading(true);
        const data = await fetchProduct(productId);
        if (!ignore) setP(data);
      } catch (e) {
        if (!ignore) setErr("Failed to load product.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => { ignore = true; };
  }, [open, productId]);

  if (!open) return null;

  return (
    <div className="pd-backdrop" onClick={onClose}>
      <div className="pd-modal" onClick={(e) => e.stopPropagation()}>
        <button className="pd-close" onClick={onClose}>×</button>

        {loading && <div className="pd-body">Loading…</div>}
        {err && <div className="pd-body">{err}</div>}

        {p && (
          <>
            <div className="pd-body">
              <img className="pd-img" src={p.image || "/images/placeholder.jpg"} alt={p.name} />
              <div>
                <h3 className="pd-info">{p.name}</h3>
                <div className="pd-cat">{p.category}</div>
                <div className="pd-price">Rs {p.price}</div>
                {p.description && <div className="pd-desc">{p.description}</div>}
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn"
                onClick={async () => {
                  await addToCart({ userId, productId: p._id, quantity: 1 });
                  onClose();
                }}
              >
                Add to Cart
              </button>
              <button className="btn ghost" onClick={onClose}>Close</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
