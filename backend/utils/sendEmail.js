import sgMail from "@sendgrid/mail";
import dotenv from "dotenv";

dotenv.config();
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendEmail = async (to, subject, html) => {
  try {
    await sgMail.send({ to, from: process.env.SENDER_EMAIL, subject, html });
    console.log("✅ Email sent to:", to);
  } catch (error) {
    console.error("❌ Email send error:", error.response?.body || error.message);
    throw new Error("Email not sent");
  }
};

export default sendEmail;
