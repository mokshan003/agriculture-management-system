import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function Payment() {
  const navigate = useNavigate();
  const { state } = useLocation() || {};
  const amount = state?.amount ?? 0;

  return (
    <div className="main" style={{maxWidth: 700}}>
      <div className="card">
        <h2>Payment</h2>
        <p className="muted">Demo payment page. Integrate Stripe/PayHere/etc. here.</p>
        <div className="total" style={{margin:"16px 0"}}>
          <span>Amount</span><strong>Rs {amount}</strong>
        </div>
        <div className="row">
          <button className="btn ghost" onClick={()=>navigate("/checkout")}>Back</button>
          <button className="btn" onClick={()=>navigate("/")}>Pay Now (mock)</button>
        </div>
      </div>
    </div>
  );
}
