import { NavLink } from "react-router";
import {
  ArrowLeft,
  Moon,
  PieChart,
  ShieldCheck,
  Sun,
  Wallet,
} from "lucide-react";
import Logo from "@/components/customUI/Logo";
import useTheme from "@/hooks/useTheme";

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1 text-[11px] leading-tight text-destructive" role="alert">
      {message}
    </p>
  );
}

function AuthShell({
  mode = "login",
  title,
  subtitle,
  switchText,
  switchLabel,
  switchTo,
  showcaseTitle,
  showcaseBody,
  children,
}) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="grid min-h-dvh w-full grid-cols-1 bg-white lg:h-dvh lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:overflow-hidden dark:bg-[#090b0a]">
      {/* Left: Full-height Form Workspace */}
      <div className="flex min-w-0 flex-col justify-between px-4 py-4 sm:px-8 sm:py-6 lg:overflow-y-auto lg:px-10 lg:py-6 xl:px-16 xl:py-8 2xl:px-24">
        {/* Top Navigation Row (Back + Logo + Switch link + Theme Toggle) */}
        <header className="mx-auto flex w-full max-w-[460px] items-center justify-between gap-3 xl:max-w-[500px] 2xl:max-w-[540px]">
          <div className="flex items-center gap-2.5">
            <NavLink
              to="/"
              aria-label="Back to home"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition-colors hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900 sm:size-9 dark:border-white/15 dark:text-gray-300 dark:hover:border-white/25 dark:hover:bg-white/5 dark:hover:text-white"
            >
              <ArrowLeft className="size-4" />
            </NavLink>
            <Logo to="/" className="text-lg sm:text-xl" />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <NavLink
              to={switchTo}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
            >
              <span className="hidden sm:inline">{switchText} </span>
              <span className="font-semibold text-myGreenMD hover:underline">
                {switchLabel}
              </span>
            </NavLink>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 sm:size-9 dark:border-white/15 dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-white"
            >
              {theme === "light" ? (
                <Moon className="size-4" />
              ) : (
                <Sun className="size-4" />
              )}
            </button>
          </div>
        </header>

        {/* Center: Title + Form */}
        <main className="mx-auto my-auto w-full max-w-[460px] py-3 sm:py-4 xl:max-w-[500px] 2xl:max-w-[540px]">
          <div className="mb-4 sm:mb-5">
            <h1 className="font-poppins text-2xl font-bold tracking-tight text-gray-900 sm:text-[28px] 2xl:text-3xl dark:text-white">
              {title}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              {subtitle}
            </p>
          </div>

          {children}
        </main>

        {/* Bottom Anchor */}
        <footer className="mx-auto flex w-full max-w-[460px] items-center justify-between gap-2 pt-2 text-[11px] text-muted-foreground xl:max-w-[500px] 2xl:max-w-[540px]">
          <span>© 2026 XseTrack</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-myGreenMD" />
            Secure personal ledger
          </span>
        </footer>
      </div>

      {/* Right: Geometric XseTrack Product Canvas (Desktop & Large Screens) */}
      <aside
        aria-hidden="true"
        className="relative hidden overflow-hidden bg-[#163f29] lg:flex lg:items-center lg:justify-center lg:p-8 xl:p-12 2xl:p-16 dark:bg-[#0c1a13]"
      >
        {/* Crisp angled geometric planes matching XseTrack's deep forest-green palette */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -right-20 h-[62%] w-[88%] -rotate-12 rounded-[44px] bg-[#1f5c3b]/80 dark:bg-[#132c1f]" />
          <div className="absolute -bottom-24 -left-16 h-[56%] w-[82%] rotate-12 rounded-[44px] bg-[#28ad1f]/25 dark:bg-[#28ad1f]/12" />
          <div className="absolute top-[16%] left-[12%] h-[42%] w-[44%] rotate-[18deg] rounded-[32px] border border-white/10 bg-[#123321]/60 dark:border-white/5 dark:bg-[#0e2117]/75" />
        </div>

        {/* Composed Product Cards */}
        <div className="relative z-10 flex w-full max-w-[420px] flex-col gap-5 xl:max-w-[480px] 2xl:max-w-[540px] 2xl:gap-6">
          {/* Upper row: Metric Spark Card + Domain Tiles */}
          <div className="flex items-center justify-center gap-4 xl:gap-5">
            <div className="w-56 rounded-2xl border border-white/15 bg-white p-5 shadow-xl xl:w-64 2xl:w-72 dark:border-white/10 dark:bg-[#121916]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  {mode === "login" ? "This month" : "Tracked spend"}
                </span>
                <span className="rounded-md bg-myGreenMD/10 px-1.5 py-0.5 text-[10px] font-semibold text-myGreenMD">
                  INR
                </span>
              </div>
              <p className="mt-1 font-poppins text-2xl font-bold tracking-tight text-gray-900 tabular-nums dark:text-white">
                ₹18,420
              </p>

              {/* Clean mini sparkline */}
              <div className="mt-3">
                <svg
                  viewBox="0 0 180 56"
                  className="h-14 w-full overflow-visible"
                >
                  <path
                    d="M4,42 C26,18 42,46 66,28 C88,12 108,38 130,22 C148,10 162,28 176,16"
                    fill="none"
                    stroke="#28ad1f"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M4,34 C28,44 48,24 74,36 C96,46 118,24 142,34 C156,40 166,30 176,34"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeOpacity="0.8"
                  />
                  <circle
                    cx="130"
                    cy="22"
                    r="11"
                    className="fill-gray-900 dark:fill-myGreenMD"
                  />
                  <text
                    x="130"
                    y="25.5"
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="700"
                    fill="#ffffff"
                  >
                    24
                  </text>
                </svg>
              </div>
            </div>

            {/* Domain Icon Tiles (aligned to XseTrack features) */}
            <div className="flex flex-col gap-3.5">
              <div className="flex size-12 items-center justify-center rounded-xl border border-white/15 bg-white shadow-lg dark:border-white/10 dark:bg-[#121916]">
                <Wallet className="size-5 text-myGreenMD" />
              </div>
              <div className="ml-4 flex size-12 items-center justify-center rounded-xl border border-white/15 bg-white shadow-lg dark:border-white/10 dark:bg-[#121916]">
                <PieChart className="size-5 text-gray-800 dark:text-gray-200" />
              </div>
            </div>
          </div>

          {/* Lower Card: Security / Ledger Trust Block */}
          <div className="rounded-2xl border border-white/15 bg-white p-5 shadow-xl xl:p-6 dark:border-white/10 dark:bg-[#121916]">
            <div className="flex items-start gap-4">
              {/* Left subtle ledger lines */}
              <div className="hidden w-20 shrink-0 space-y-2 pt-1 sm:block">
                <div className="h-2 w-14 rounded-full bg-myGreenMD" />
                <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-white/10" />
                <div className="h-2 w-16 rounded-full bg-gray-100 dark:bg-white/10" />
                <div className="h-2 w-12 rounded-full bg-gray-100 dark:bg-white/10" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="mb-2 flex size-8 items-center justify-center rounded-lg bg-myGreenMD/10">
                  <ShieldCheck className="size-4 text-myGreenMD" />
                </div>
                <h2 className="font-poppins text-sm font-semibold text-gray-900 dark:text-white">
                  {showcaseTitle}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {showcaseBody}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export { FieldError };
export default AuthShell;
