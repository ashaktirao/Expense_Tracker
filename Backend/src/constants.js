const isProduction = process.env.NODE_ENV === "production";

// Overridable via env vars so the same code works on local HTTP and cross-origin HTTPS
const cookieSecure = process.env.COOKIE_SECURE
  ? process.env.COOKIE_SECURE === "true"
  : isProduction;

const cookieSameSite =
  process.env.COOKIE_SAME_SITE || (cookieSecure ? "none" : "lax");

const baseCookieOptions = {
  httpOnly: true,
  secure: cookieSecure,
  sameSite: cookieSameSite,
};

// Cookie options for secure use. Only server can handle cookies.
const cookieOptions1d = {
  ...baseCookieOptions,
  maxAge: 24 * 60 * 60 * 1000,
};

const cookieOptions7d = {
  ...baseCookieOptions,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// Used with res.clearCookie (matching flags without maxAge)
const clearCookieOptions = { ...baseCookieOptions };

export { cookieOptions1d, cookieOptions7d, clearCookieOptions };