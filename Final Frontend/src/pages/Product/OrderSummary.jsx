// frontend/src/pages/OrderSummary.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { getOrder, updateOrder, deleteOrder } from "../../api";
import ReportButtons from "../../components/Product/ReportButtons";

function toLocalDateInputValue(d) {
  try {
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return "";
    const off = dt.getTimezoneOffset();
    const dtLocal = new Date(dt.getTime() - off * 60 * 1000);
    return dtLocal.toISOString().slice(0, 10);
  } catch {
    return "";
  }
}

export default function OrderSummary() {
  const loc = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const orderFromNav = loc?.state?.order || null;
  const [order, setOrder] = useState(orderFromNav);
  const id = orderFromNav?._id || params.get("id");

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  // editable form state
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    deliveryDate: "",
    timeslot: "",
    notes: "",
    subscription: {
      enabled: false,
      frequency: "daily",
      occurrences: 30,
      startDate: "",
    },
  });

  // load order if not passed via navigation
  useEffect(() => {
    (async () => {
      if (!order && id) {
        try {
          const o = await getOrder(id);
          setOrder(o);
        } catch (e) {
          console.error("Failed to load order:", e);
          setErr(e?.response?.data?.message || "Failed to load order");
        }
      }
    })();
  }, [id, order]);

  // seed form from order when switching to edit
  useEffect(() => {
    if (!order) return;
    if (!editing) return;
    setForm({
      name: order.name || "",
      phone: order.phone || "",
      address: order.address || "",
      deliveryDate: order.subscription?.enabled ? "" : toLocalDateInputValue(order.deliveryDate || ""),
      timeslot: order.timeslot || "",
      notes: order.notes || "",
      subscription: {
        enabled: !!order.subscription?.enabled,
        frequency: order.subscription?.frequency || "daily",
        occurrences: order.subscription?.occurrences ?? 30,
        startDate: order.subscription?.enabled ? toLocalDateInputValue(order.subscription?.startDate || "") : "",
      },
    });
  }, [editing, order]);

  const subtotal = useMemo(
    () => (order?.subtotal ?? (order?.items || []).reduce((s, it) => s + (it.price || 0) * (it.quantity || 0), 0)),
    [order]
  );

  if (!order) {
    return (
      <div className="page">
        <main className="main">
          <h2>Order Summary</h2>
          {err ? <p style={{ color: "crimson" }}>{err}</p> : <p>Loading order details…</p>}
        </main>
      </div>
    );
  }

  const startEdit = () => {
    setErr("");
    setEditing(true);
  };

  const cancelEdit = () => {
    setErr("");
    setEditing(false);
  };

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    // subscription.* fields
    if (name.startsWith("subscription.")) {
      const key = name.split(".")[1];
      setForm((f) => ({
        ...f,
        subscription: {
          ...f.subscription,
          [key]: type === "checkbox" ? checked : value,
        },
      }));
      return;
    }
    setForm((f) => ({ ...f, [name]: value }));
  };

  const saveEdit = async () => {
    try {
      setSaving(true);
      setErr("");

      // Build payload (server recomputes totals)
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address,
        timeslot: form.timeslot,
        notes: form.notes,
        subscription: {
          enabled: !!form.subscription.enabled,
          frequency: form.subscription.frequency,
          occurrences: Number(form.subscription.occurrences) || 0,
          startDate: form.subscription.enabled ? form.subscription.startDate : null,
        },
      };
      if (!payload.subscription.enabled) {
        payload.deliveryDate = form.deliveryDate || null;
      }

      // VERY basic required validation on client
      if (!payload.name || !payload.phone || !payload.address) {
        setErr("Please fill name, phone and address.");
        setSaving(false);
        return;
      }
      if (!payload.subscription.enabled && !payload.deliveryDate) {
        setErr("Please choose a delivery date (or enable subscription).");
        setSaving(false);
        return;
      }
      if (payload.subscription.enabled) {
        if (!payload.subscription.startDate) {
          setErr("Please choose subscription start date.");
          setSaving(false);
          return;
        }
        if (payload.subscription.occurrences < 1) {
          setErr("Occurrences must be 1 or more.");
          setSaving(false);
          return;
        }
      }

      const updated = await updateOrder(order._id, payload);
      setOrder(updated);
      setEditing(false);
    } catch (e) {
      console.error("updateOrder failed:", e);
      setErr(e?.response?.data?.message || "Failed to update order");
    } finally {
      setSaving(false);
    }
  };

  const doDelete = async () => {
    if (!window.confirm("Delete this order permanently?")) return;
    try {
      await deleteOrder(order._id);
      // go home after delete
      navigate("/");
    } catch (e) {
      console.error("deleteOrder failed:", e);
      alert(e?.response?.data?.message || "Failed to delete order");
    }
  };

  return (
    <div className="page">
      <main className="main">
        <h2>Order Summary</h2>

        {!editing ? (
          <>
            <div className="order-card">
              <div><strong>Order ID:</strong> {order._id}</div>
              <div><strong>Name:</strong> {order.name}</div>
              <div><strong>Phone:</strong> {order.phone}</div>
              <div><strong>Address:</strong> <pre style={{ whiteSpace: "pre-wrap" }}>{order.address}</pre></div>
              {!order.subscription?.enabled && (
                <div><strong>Delivery Date:</strong> {order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString() : "—"}</div>
              )}
              <div><strong>Time Slot:</strong> {order.timeslot || "—"}</div>

              {order.subscription?.enabled && (
                <>
                  <div><strong>Subscription:</strong> Yes</div>
                  <div><strong>Frequency:</strong> {order.subscription.frequency}</div>
                  <div><strong>Occurrences:</strong> {order.subscription.occurrences}</div>
                  <div><strong>Start:</strong> {order.subscription.startDate ? new Date(order.subscription.startDate).toLocaleDateString() : "—"}</div>
                </>
              )}

              <h4 style={{ marginTop: 12 }}>Items</h4>
              <ul>
                {order.items.map(it => (
                  <li key={it.productId || it.name}>
                    {it.name} × {it.quantity} @ Rs {it.price} = <strong>Rs {(it.price || 0) * (it.quantity || 0)}</strong>
                  </li>
                ))}
              </ul>

              <div style={{ marginTop: 12 }}>
                <div>Subtotal: <strong>Rs {order.subtotal ?? subtotal}</strong></div>
                <div>Discount: <strong>Rs {order.discount || 0}</strong> {order.promoCode ? `(code: ${order.promoCode})` : ""}</div>
                <div>Total: <strong>Rs {order.total ?? (order.subtotal ?? subtotal) - (order.discount || 0)}</strong></div>
              </div>

              {order.notes && (
                <div style={{ marginTop: 12 }}>
                  <div><strong>Notes:</strong></div>
                  <pre style={{ whiteSpace: "pre-wrap" }}>{order.notes}</pre>
                </div>
              )}
            </div>

            {/* Actions */}
            <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn" onClick={() => navigate("/")}>Back to Home</button>
              <button className="btn btn-green" onClick={startEdit}>Edit</button>
              <button className="btn btn-danger" onClick={doDelete}>Delete</button>
            </div>

            {/* Export buttons */}
            <ReportButtons order={order} />
          </>
        ) : (
          // EDIT MODE
          <div className="order-card">
            <h3>Edit Order</h3>
            {err && <p style={{ color: "crimson" }}>{err}</p>}

            <div className="form-grid">
              <label>
                <span>Name *</span>
                <input name="name" value={form.name} onChange={onChange} />
              </label>
              <label>
                <span>Phone *</span>
                <input name="phone" value={form.phone} onChange={onChange} />
              </label>
            </div>

            <label style={{ display: "block", marginTop: 8 }}>
              <span>Address *</span>
              <textarea name="address" rows={3} value={form.address} onChange={onChange} />
            </label>

            <div className="form-grid" style={{ marginTop: 8 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  type="checkbox"
                  name="subscription.enabled"
                  checked={!!form.subscription.enabled}
                  onChange={onChange}
                />
                <span>Subscription</span>
              </label>

              <label>
                <span>Time Slot</span>
                <select name="timeslot" value={form.timeslot} onChange={onChange}>
                  <option value="">Any</option>
                  <option value="6-8 AM">6-8 AM</option>
                  <option value="8-10 AM">8-10 AM</option>
                  <option value="4-6 PM">4-6 PM</option>
                </select>
              </label>
            </div>

            {!form.subscription.enabled && (
              <label style={{ display: "block", marginTop: 8 }}>
                <span>Delivery Date *</span>
                <input
                  type="date"
                  name="deliveryDate"
                  value={form.deliveryDate}
                  onChange={onChange}
                />
              </label>
            )}

            {form.subscription.enabled && (
              <div className="form-grid" style={{ marginTop: 8 }}>
                <label>
                  <span>Frequency</span>
                  <select
                    name="subscription.frequency"
                    value={form.subscription.frequency}
                    onChange={onChange}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </label>

                <label>
                  <span>Occurrences</span>
                  <input
                    type="number"
                    min={1}
                    name="subscription.occurrences"
                    value={form.subscription.occurrences}
                    onChange={onChange}
                  />
                </label>

                <label>
                  <span>Start Date *</span>
                  <input
                    type="date"
                    name="subscription.startDate"
                    value={form.subscription.startDate}
                    onChange={onChange}
                  />
                </label>
              </div>
            )}

            <label style={{ display: "block", marginTop: 8 }}>
              <span>Notes</span>
              <textarea name="notes" rows={3} value={form.notes} onChange={onChange} />
            </label>

            <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn" onClick={cancelEdit} disabled={saving}>Cancel</button>
              <button className="btn btn-green" onClick={saveEdit} disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
