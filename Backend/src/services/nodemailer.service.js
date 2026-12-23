import nodemailer from "nodemailer";
import transporter from "../configs/nodemailer.config.js";

const sendEmail = async (to, subject, text, html, options = {}) => {
  if (!transporter) {
    console.error("Cannot send email: mail transporter is not configured");
    return null;
  }

  try {
    const info = await transporter.sendMail({
      from: `"Admin" <${process.env.GOOGLE_USER}>`, // sender address
      to, // list of recipients
      replyTo: options.replyTo,
      subject, // subject line
      text, // plain text body
      html, // HTML body
    });

    console.log("Message sent: %s", info.messageId);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log("Preview URL: %s", previewUrl);
    }
    return info;
  } catch (err) {
    console.error("Error while sending mail:", err.message || err);
    return null;
  }
};

export { sendEmail };
