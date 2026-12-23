import nodemailer from "nodemailer";

const hasEmailConfig = Boolean(
  process.env.GOOGLE_USER &&
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_REFRESH_TOKEN,
);

const transporter = hasEmailConfig
  ? nodemailer.createTransport({
      service: "gmail",
      auth: {
        type: "OAuth2",
        user: process.env.GOOGLE_USER,
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
      },
    })
  : null;

if (transporter) {
  // Verify connection lazily without crashing startup if SMTP is blocked on a host
  transporter.verify((error) => {
    if (error) {
      console.warn("Email server verification warning:", error.message);
    } else {
      console.log("Email server is ready to send messages");
    }
  });
} else {
  console.warn(
    "Google OAuth2 email env vars not fully configured — email sending disabled",
  );
}

export default transporter;
