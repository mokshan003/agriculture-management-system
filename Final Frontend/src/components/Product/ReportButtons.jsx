// frontend/src/components/ReportButtons.jsx
import React from "react";
import jsPDF from "jspdf";
import "jspdf-autotable";  // ⬅ this line is required to add doc.autoTable

export default function ReportButtons({ order }) {
  if (!order) return null;

  const handlePDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Order Summary", 14, 20);

    // Basic customer info
    doc.setFontSize(12);
    doc.text(`Order ID: ${order._id}`, 14, 30);
    doc.text(`Name: ${order.name}`, 14, 38);
    doc.text(`Phone: ${order.phone}`, 14, 46);
    doc.text(`Address: ${order.address}`, 14, 54);

    // Items table
    const rows = order.items.map((it) => [
      it.name,
      it.quantity,
      `Rs ${it.price}`,
      `Rs ${it.price * it.quantity}`,
    ]);

    doc.autoTable({
      startY: 65,
      head: [["Product", "Qty", "Price", "Total"]],
      body: rows,
    });

    // Totals
    let y = doc.lastAutoTable.finalY + 10;
    doc.text(`Subtotal: Rs ${order.subtotal}`, 14, y);
    y += 8;
    doc.text(`Discount: Rs ${order.discount || 0}`, 14, y);
    y += 8;
    doc.text(`Grand Total: Rs ${order.total}`, 14, y);

    doc.save(`order_${order._id}.pdf`);
  };

  return (
    <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
      <button className="btn" onClick={handlePDF}>Export PDF</button>
      <button className="btn" onClick={() => window.print()}>Print</button>
    </div>
  );
}
