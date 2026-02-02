const nodemailer = require("nodemailer");
const twilio = require("twilio");

/* ---------------- EMAIL SETUP (NO CHANGE) ---------------- */
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

async function sendEmail({ to, subject, html }) {
  if (!to) throw new Error("Email recipient missing");

  await transporter.sendMail({
    from: `"AI Store" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html
  });
}

/* ---------------- WHATSAPP SETUP (FIXED) ---------------- */
const twilioClient = twilio(
  process.env.TWILIO_SID,
  process.env.TWILIO_AUTH_TOKEN
);

async function sendWhatsApp({ to, message }) {
  try {
    if (!to) {
      console.log("⚠️ WhatsApp skipped – no number");
      return;
    }

    let whatsappTo = to.startsWith("whatsapp:")
      ? to
      : `whatsapp:${to}`;

    console.log("📲 Sending WhatsApp to:", whatsappTo);

    const res = await twilioClient.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM,
      to: whatsappTo,
      body: message
    });

    console.log("✅ WhatsApp sent:", res.sid);
  } catch (err) {
    console.error("❌ WhatsApp ERROR FULL:", err.message);
    console.error(err);
  }
}


module.exports = {
  sendEmail,
  sendWhatsApp
};
