const nodemailer = require("nodemailer");
require("dotenv").config();

/**
 * Strips HTML tags to generate a plain-text fallback automatically.
 * Having both text + html greatly improves Gmail inbox deliverability.
 */
const htmlToText = (html) =>
  html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/tr>/gi, "\n")
    .replace(/<\/td>/gi, " | ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const sendEmail = async ({ email, subject, html }) => {
  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true, // SSL — more reliable than service:"gmail" shorthand
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    const mailOptions = {
      // Proper display name reduces spam scoring
      from: `"ShopNest" <${process.env.EMAIL_USER}>`,
      replyTo: process.env.EMAIL_USER,
      to: email,
      subject: subject,

      // CRITICAL: Always provide both text and html — Gmail spam filter
      // heavily penalises HTML-only emails with no plain text alternative
      text: htmlToText(html),
      html: html,

      // Headers that signal a transactional (not marketing) email
      headers: {
        "X-Mailer": "ShopNest Mailer",
        "X-Priority": "3", // Normal priority (1=high gets flagged)
        "Precedence": "bulk",
        "X-Entity-Ref-ID": `shopnest-${Date.now()}`,
      },
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("[EMAIL] Sent successfully to:", email, "| MsgID:", info.messageId);
    return info;
  } catch (error) {
    console.error("[EMAIL] Sending failed to:", email, "|", error.message);
    return null;
  }
};

module.exports = sendEmail;
