
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCart, placeOrder } from "../../api";

const USER = import.meta.env.REACT_APP_USER || "user1";


const PROMOS = {
  SAVE10: { label: "10% off" },
  FLAT100: { label: "Rs 100 off" },
};

export default function Checkout() {
  const navigate = useNavigate();
  const [cart, setCart] = useState({ items: [] });

  
  const [deliveryDate, setDeliveryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeslot, setTimeslot] = useState("11 AM - 2 PM");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  
  const [notes, setNotes] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoHint, setPromoHint] = useState("");

  
  const [planEnabled, setPlanEnabled] = useState(false);
  const [frequency, setFrequency] = useState("weekly");
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [occurrences, setOccurrences] = useState(4);

  useEffect(() => {
    (async () => setCart(await getCart(USER)))();
  }, []);

  const subtotal = useMemo(
    () =>
      (cart?.items || []).reduce(
        (s, it) => s + (it.productId?.price || 0) * (it.quantity || 0),
        0
      ),
    [cart]
  );

  
  useEffect(() => {
    const key = promoCode.trim().toUpperCase();
    setPromoHint(PROMOS[key]?.label || "");
  }, [promoCode]);

  const submit = async (e) => {
    e.preventDefault();

    
    if (!name.trim() || !phone.trim() || !address.trim()) {
      alert("Please fill in name, phone, and address.");
      return;
    }
    if (!planEnabled && !deliveryDate) {
      alert("Please select a delivery date (or enable subscription).");
      return;
    }
    if (planEnabled) {
      if (!startDate) {
        alert("Please set a subscription start date.");
        return;
      }
      if (!["daily", "weekly", "monthly"].includes(frequency)) {
        alert("Please select a valid subscription frequency.");
        return;
      }
      if (Number(occurrences) <= 0) {
        alert("Occurrences must be at least 1.");
        return;
      }
    }

    const payload = {
      userId: USER,
      items: (cart.items || []).map((i) => ({
        productId: i.productId?._id || i.productId,
        quantity: i.quantity,
      })),
      
      deliveryDate,
      timeslot,
      
      name,
      phone,
      address,
     
      notes,
      promoCode: promoCode.trim(),
      
      subscription: planEnabled
        ? {
            enabled: true,
            frequency,
            startDate,
            occurrences: Number(occurrences) || 1,
          }
        : { enabled: false },
    };

    try {
      const order = await placeOrder(payload);
      navigate("/order-summary", { state: { order } });
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to place order");
    }
  };

  return (
    <div className="page narrow">
      <h2>Checkout</h2>
      <form onSubmit={submit} className="form">
        <div className="grid2">
          {/* Left side: form */}
          <section className="card">
            <h3>Delivery Details</h3>

            {!planEnabled && (
              <>
                <label className="field">
                  <span>Delivery date *</span>
                  <input type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
                </label>

                <label className="field">
                  <span>Timeslot *</span>
                  <select value={timeslot} onChange={(e) => setTimeslot(e.target.value)}>
                    <option>8 AM - 11 AM</option>
                    <option>11 AM - 2 PM</option>
                    <option>2 PM - 5 PM</option>
                    <option>5 PM - 8 PM</option>
                  </select>
                </label>
              </>
            )}

            <h3>Contact & Address</h3>
            <label className="field">
              <span>Full name *</span>
              <input value={name} onChange={(e) => setName(e.target.value)}  />
            </label>
            <label className="field">
              <span>Phone *</span>
              <input value={phone} onChange={(e) => setPhone(e.target.value)}  />
            </label>
            <label className="field">
              <span>Address *</span>
              <textarea rows={3} value={address} onChange={(e) => setAddress(e.target.value)} />
            </label>

            
            <label className="field">
              <span>Promo / Coupon (optional)</span>
              <div className="row">
                <input
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  
                />
                <span className="hint">{promoHint}</span>
              </div>
            </label>

            
            <label className="field">
              <span>Notes (optional)</span>
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>

            
            <div className="divider" />
            <h3>Plan</h3>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={planEnabled}
                onChange={(e) => setPlanEnabled(e.target.checked)}
              />
              <span>Repeat this order on a schedule (subscription)</span>
            </label>

            {planEnabled && (
              <div className="grid3">
                <label className="field">
                  <span>Frequency *</span>
                  <select value={frequency} onChange={(e) => setFrequency(e.target.value)}>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </label>
                <label className="field">
                  <span>Start date *</span>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </label>
                <label className="field">
                  <span>Occurrences *</span>
                  <input
                    type="number"
                    min="1"
                    value={occurrences}
                    onChange={(e) => setOccurrences(e.target.value)}
                  />
                </label>
              </div>
            )}

            <div className="actions-right">
              <button type="submit" className="btn primary">Confirm & Continue</button>
            </div>
          </section>

          {/* Right side: summary */}
          <aside className="card">
            <h3>Order Summary</h3>
            {(cart.items || []).map((it) => (
              <div className="row between" key={(it.productId?._id || it.productId) + ""}>
                <div>{it.productId?.name}</div>
                <div>x {it.quantity}</div>
                <div>Rs {it.productId?.price}</div>
              </div>
            ))}
            <div className="row between total">
              <div>Subtotal</div>
              <div>Rs {subtotal}</div>
            </div>
            {planEnabled ? (
              <div className="muted small">
                * Final total will be multiplied by occurrences on the server.
              </div>
            ) : (
              <div className="muted small">
                * Any promo discount will be applied on the server.
              </div>
            )}
          </aside>
        </div>
      </form>
    </div>
  );
}
