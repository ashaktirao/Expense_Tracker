// Sends mail through the Gmail REST API (HTTPS, port 443) instead of SMTP,
// because some free hosts block the SMTP ports. Nodemailer is only used here
// to build the raw email message.
import MailComposer from "nodemailer/lib/mail-composer/index.js";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SEND_URL = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";

// Swap the long-lived refresh token for a short-lived access token
const getAccessToken = async () => {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
    signal: AbortSignal.timeout(10000),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(`Google token request failed: ${data.error}`);
  }
  return data.access_token;
};

const sendEmail = async (to, subject, text, html, options = {}) => {
  const { GOOGLE_USER, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN } =
    process.env;

  if (!GOOGLE_USER || !GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REFRESH_TOKEN) {
    console.error("Cannot send email: Google OAuth2 env vars are not configured");
    return null;
  }

  try {
    const message = await new MailComposer({
      from: `"Admin" <${GOOGLE_USER}>`,
      to,
      replyTo: options.replyTo,
      subject,
      text,
      html,
    })
      .compile()
      .build();

    const response = await fetch(SEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await getAccessToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw: message.toString("base64url") }),
      signal: AbortSignal.timeout(10000),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || `Gmail API returned ${response.status}`);
    }

    console.log("Message sent: %s", data.id);
    return { messageId: data.id };
  } catch (err) {
    console.error("Error while sending mail:", err.message || err);
    return null;
  }
};

export { sendEmail };
