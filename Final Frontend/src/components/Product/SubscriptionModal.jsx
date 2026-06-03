import React, { useState } from "react";

export default function SubscriptionModal({ open, onClose, products, onCreate }) {
  const [items, setItems] = useState([]);
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0,10));
  const [frequency, setFrequency] = useState("monthly");

  if (!open) return null;

  const toggle = (p) => {
    const found = items.find(i => i.productId === p._id);
    if (found) {
      setItems(items.filter(i => i.productId !== p._id));
    } else {
      setItems([...items, { productId: p._id, quantity: 1 }]);
    }
  };

  const changeQty = (id, q) => {
    setItems(items.map(i => i.productId === id ? { ...i, quantity: Math.max(1, q) } : i));
  };

  return (
    <div className="modal">
      <div className="modal-card">
        <div className="modal-head">
          <strong>Create Subscription</strong>
          <button className="icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="row gap">
            <label>Start date
              <input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} />
            </label>
            <label>Frequency
              <select value={frequency} onChange={e=>setFrequency(e.target.value)}>
                <option value="monthly">Monthly</option>
                <option value="weekly">Weekly</option>
              </select>
            </label>
          </div>

          <div className="sub-grid">
            {products.map(p => {
              const sel = items.find(i => i.productId === p._id);
              return (
                <div key={p._id} className={`sub-item ${sel ? "selected" : ""}`}>
                  <div>{p.name}</div>
                  <div className="muted">Rs {p.price}</div>
                  {!sel ? (
                    <button className="btn tiny" onClick={() => toggle(p)}>Add</button>
                  ) : (
                    <div className="qty">
                      <button onClick={() => changeQty(p._id, sel.quantity - 1)}>-</button>
                      <span>{sel.quantity}</span>
                      <button onClick={() => changeQty(p._id, sel.quantity + 1)}>+</button>
                      <button className="icon danger" onClick={() => toggle(p)}>🗑</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn"
            onClick={() => onCreate({ startDate, frequency, items })}
            disabled={!items.length}
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
}
