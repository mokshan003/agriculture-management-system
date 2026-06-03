
import React from "react";

export default function CartDrawer({
  open,
  onClose,
  cart,
  onInc,
  onDec,
  onRemove,
  onClear,
  onCheckout,
}) {
  const safeItems = Array.isArray(cart?.items) ? cart.items : [];

  const total = safeItems.reduce((sum, it) => {
    const price = it?.productId?.price ?? 0;
    const qty = it?.quantity ?? 0;
    return sum + price * qty;
  }, 0);

  return (
    <div className={`drawer ${open ? "open" : ""}`}>
      <div className="drawer-header">
        <h3>My Cart</h3>
        <button className="icon" onClick={onClose}>✕</button>
      </div>

      <div className="drawer-body">
        {safeItems.length === 0 && <div className="muted">Your cart is empty.</div>}

        {safeItems.map((it) => {
          const p = it?.productId;
          if (!p) return null; 
          return (
            <div key={it._id || p._id} className="cart-row">
              <div className="cart-name">{p.name}</div>
              <div className="cart-qty">
                <button onClick={() => onDec(p._id)}>-</button>
                <span>{it.quantity}</span>
                <button onClick={() => onInc(p._id)}>+</button>
              </div>
              <div className="cart-price">Rs {p.price}</div>
              <button className="cart-remove" onClick={() => onRemove(p._id)}>×</button>
            </div>
          );
        })}
      </div>

      <div className="drawer-footer">
        <div className="total">
          <span>Total</span>
          <span>Rs {total}</span>
        </div>

        <div className="drawer-actions">
          <button className="btn secondary" onClick={onClear} disabled={safeItems.length === 0}>
            Clear
          </button>
          <button className="btn primary" onClick={onCheckout} disabled={safeItems.length === 0}>
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
