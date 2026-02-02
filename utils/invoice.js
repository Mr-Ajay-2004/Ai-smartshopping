const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

module.exports = function generateInvoice(order) {
  return new Promise((resolve, reject) => {
    const dir = path.join(__dirname, "../public/invoices");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const filePath = path.join(dir, `${order._id}.pdf`);

    const doc = new PDFDocument({ size: "A4", margin: 40 });
    doc.pipe(fs.createWriteStream(filePath));

    const gold = "#C9A24D";
    const dark = "#222";

    /* ===== HEADER ===== */
    doc
      .fillColor(gold)
      .fontSize(26)
      .text("AI STORE", { align: "center" });

    doc
      .fillColor(dark)
      .fontSize(11)
      .text("Premium Fashion & Lifestyle", { align: "center" });

    doc.moveDown();

    doc.moveTo(40, doc.y).lineTo(555, doc.y).strokeColor(gold).stroke();
    doc.moveDown(1.5);

    /* ===== ORDER CARD ===== */
    doc
      .roundedRect(40, doc.y, 515, 90, 10)
      .stroke("#ddd");

    const top = doc.y + 12;

    doc.fontSize(11).fillColor(dark);
    doc.text(`Invoice ID: ${order._id}`, 60, top);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 60, top + 18);
    doc.text(`Status: ${order.status}`, 60, top + 36);

    doc
      .fontSize(14)
      .fillColor(gold)
      .text(`₹ ${order.totalAmount}`, 400, top + 25);

    doc.moveDown(6);

    /* ===== CUSTOMER ===== */
    doc.fontSize(14).fillColor(gold).text("Customer Details");
    doc.moveDown(0.4);

    doc.fontSize(11).fillColor(dark);
    doc.text(`Name : ${order.userId?.name || "-"}`);
    doc.text(`Email : ${order.userId?.email || "-"}`);
    doc.text(`Phone : ${order.address?.phone || "-"}`);
    doc.text(
      `Address : ${order.address?.line1 || ""}, ${order.address?.city || ""} - ${order.address?.pincode || ""}`
    );

    doc.moveDown(1.5);

    /* ===== ITEMS HEADER ===== */
    doc.fontSize(14).fillColor(gold).text("Order Items");
    doc.moveDown(0.5);

    const tableTop = doc.y;

    doc.fillColor("#000").fontSize(11);
    doc.text("Product", 50, tableTop);
    doc.text("Qty", 300, tableTop);
    doc.text("Color", 360, tableTop);
    doc.text("Size", 440, tableTop);

    doc.moveTo(40, tableTop + 15).lineTo(555, tableTop + 15).stroke("#ccc");

    let y = tableTop + 25;

    order.products.forEach(p => {
      doc.text(p.name || "Item", 50, y);
      doc.text(p.qty || 1, 300, y);
      doc.text(p.color || "-", 360, y);
      doc.text(p.size || "-", 440, y);
      y += 22;
    });

    doc.moveDown(2);

    /* ===== TOTAL BOX ===== */
    doc
      .roundedRect(350, y + 10, 205, 50, 10)
      .fillOpacity(0.05)
      .fill(gold)
      .fillOpacity(1);

    doc
      .fillColor("#000")
      .fontSize(12)
      .text("Grand Total", 365, y + 20);

    doc
      .fontSize(16)
      .fillColor(gold)
      .text(`₹ ${order.totalAmount}`, 450, y + 18);

    doc.moveDown(5);

    /* ===== FOOTER ===== */
    doc
      .fontSize(10)
      .fillColor("#555")
      .text("Thank you for shopping with AI Store 💛", { align: "center" });

    doc
      .moveDown(0.3)
      .fontSize(9)
      .text("This is a system generated invoice.", { align: "center" });

    doc.end();

    resolve(`/invoices/${order._id}.pdf`);
  });
};
