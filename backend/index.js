
import { Elysia } from "elysia";
import { cors } from "@elysia/cors";
import nodemailer from "nodemailer";

const PORT = Number(process.env.PORT || 3001);
const FRONTEND_URL =
  process.env.FRONTEND_URL || "http://localhost:3000";

const SMTP_USER = process.env.SMTP_USER;
const SMTP_APP_PASSWORD = process.env.SMTP_APP_PASSWORD;
const CONTACT_RECEIVER_EMAIL = process.env.CONTACT_RECEIVER_EMAIL;

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

const getTodayInIndia = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(
    parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const transporter =
  SMTP_USER && SMTP_APP_PASSWORD
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: Number(process.env.SMTP_PORT || 465),
        secure: process.env.SMTP_SECURE !== "false",
        auth: {
          user: SMTP_USER,
          pass: SMTP_APP_PASSWORD,
        },
      })
    : null;

const app = new Elysia()
  .use(
    cors({
      origin: FRONTEND_URL,
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type"],
    })
  )

  .get("/", () => ({
    success: true,
    message: "Olentra Real Estate API is running!",
  }))

  .get("/health", () => ({
    status: "ok",
  }))

  .post("/api/bookings", async ({ body, set }) => {
    const data = body || {};

    const name = String(data.name || "").trim();
    const email = String(data.email || "").trim();
    const phone = String(data.phone || "").trim();
    const preferredDate = String(data.preferredDate || "").trim();
    const message = String(data.message || "").trim();

    const parsedPreferredDate = new Date(`${preferredDate}T00:00:00.000Z`);
    const validDateFormat = /^\d{4}-\d{2}-\d{2}$/.test(preferredDate);
    const validCalendarDate =
      validDateFormat &&
      !Number.isNaN(parsedPreferredDate.getTime()) &&
      parsedPreferredDate.toISOString().slice(0, 10) === preferredDate;
    const dateIsNotInPast = validCalendarDate && preferredDate >= getTodayInIndia();

    if (
      name.length < 2 ||
      name.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      phone.length < 7 ||
      phone.length > 25 ||
      !/^[\d+\s().-]+$/.test(phone) ||
      !dateIsNotInPast ||
      message.length > 2000
    ) {
      set.status = 400;
      return {
        success: false,
        message: "Please provide valid booking details.",
      };
    }

    if (!transporter || !CONTACT_RECEIVER_EMAIL) {
      set.status = 500;
      return {
        success: false,
        message: "Email service is not configured.",
      };
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone);
    const safeDate = escapeHtml(preferredDate);
    const safeMessage = escapeHtml(message || "No message provided.");

    try {
      // Send the viewing request to the property team.
      await transporter.sendMail({
        from: `"Olentra Residences" <${SMTP_USER}>`,
        to: CONTACT_RECEIVER_EMAIL,
        replyTo: email,
        subject: `New viewing request from ${name}`,
        text: `
New property viewing request

Name: ${name}
Email: ${email}
Phone: ${phone}
Preferred date: ${preferredDate}

Message:
${message || "No message provided."}
        `,
        html: `
          <h2>New Property Viewing Request</h2>
          <p><b>Name:</b> ${safeName}</p>
          <p><b>Email:</b> ${safeEmail}</p>
          <p><b>Phone:</b> ${safePhone}</p>
          <p><b>Preferred date:</b> ${safeDate}</p>
          <p><b>Message:</b> ${safeMessage}</p>
        `,
      });

      // Send a confirmation email to the visitor.
      let confirmationSent = false;

      try {
        await transporter.sendMail({
          from: `"Olentra Residences" <${SMTP_USER}>`,
          to: email,
          subject: "Your property viewing request was received",
          text: `Hello ${name}, we have received your property viewing request for ${preferredDate}. Our team will contact you soon.`,
          html: `
            <h2>Thank you, ${safeName}!</h2>
            <p>We have received your property viewing request.</p>
            <p><b>Preferred date:</b> ${safeDate}</p>
            <p>Our team will contact you soon.</p>
          `,
        });

        confirmationSent = true;
      } catch (emailError) {
        console.error(
          "Visitor confirmation email failed:",
          emailError.message
        );
      }

      return {
        success: true,
        message: "Your viewing request has been received.",
        confirmationSent,
      };
    } catch (error) {
      console.error("Booking email failed:", error.message);

      set.status = 502;
      return {
        success: false,
        message: "Unable to send your request. Please try again.",
      };
    }
  })

  ;

// Vercel invokes the exported Elysia app as a Function.
// Locally, keep the Bun HTTP server so "bun run index.js" still works.
if (!process.env.VERCEL) {
  app.listen({ port: PORT, hostname: "0.0.0.0" });
  console.log(`Olentra backend running at http://localhost:${PORT}`);
}

export default app;
