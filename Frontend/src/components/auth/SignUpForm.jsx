import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router";
import {
  ArrowRight,
  AtSign,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Upload,
  User,
} from "lucide-react";
import AuthShell, { FieldError } from "./AuthShell.jsx";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { registerSchema } from "@/validations/user.validation";

const INPUT_CLASS =
  "h-9 w-full min-w-0 bg-transparent pl-7 pr-7 text-sm text-foreground caret-foreground placeholder:text-muted-foreground/70 outline-none sm:h-10";

function SignUpForm({
  fullname,
  setFullname,
  email,
  setEmail,
  username,
  setUsername,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  agreed,
  setAgreed,
  defaultPicture,
  setDefaultPicture,
  errors = {},
  isPending = false,
  onSubmitHandler,
}) {
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (defaultPicture instanceof File) {
      const url = URL.createObjectURL(defaultPicture);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl(null);
    return undefined;
  }, [defaultPicture]);

  const isFullnameValid = registerSchema.shape.fullname.safeParse(fullname).success;
  const isUsernameValid = registerSchema.shape.username.safeParse(username).success;
  const isEmailValid = registerSchema.shape.email.safeParse(email).success;

  const passwordRules = [
    {
      label: "At least 8 characters",
      met: password.length >= 8 && password.length <= 64,
    },
    {
      label: "Uppercase & lowercase (A-Z, a-z)",
      met: /[A-Z]/.test(password) && /[a-z]/.test(password),
    },
    {
      label: "At least one number (0-9)",
      met: /[0-9]/.test(password),
    },
  ];

  return (
    <AuthShell
      mode="register"
      title="Sign Up"
      subtitle="Track every rupee cleanly with custom categories and clear analytics."
      switchText="Already a member?"
      switchLabel="Sign in"
      switchTo="/authentication/login"
      showcaseTitle="Your ledger, your control"
      showcaseBody="Verified email access, category breakdowns, and monthly spending clarity from day one."
    >
      <form onSubmit={onSubmitHandler} className="space-y-3 sm:space-y-3.5" noValidate>
        {/* Compact Profile Photo Bar */}
        <div>
          <div
            className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors ${
              errors.defaultPicture
                ? "border-destructive bg-destructive/5"
                : "border-gray-200 bg-gray-50/70 dark:border-white/10 dark:bg-white/[0.03]"
            }`}
          >
            <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background sm:size-10">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Selected profile preview"
                  className="size-full object-cover"
                />
              ) : (
                <User className="size-4 text-muted-foreground" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-gray-900 dark:text-gray-100">
                {defaultPicture instanceof File
                  ? defaultPicture.name
                  : "Profile picture"}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                JPEG, PNG or WEBP · Max 5MB
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={isPending}
              onClick={() => fileInputRef.current?.click()}
              className="shrink-0 cursor-pointer"
            >
              <Upload className="size-3" />
              {defaultPicture ? "Change" : "Upload"}
            </Button>

            <input
              ref={fileInputRef}
              id="signup-picture"
              name="defaultPicture"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={isPending}
              onChange={(e) => setDefaultPicture(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </div>
          <FieldError message={errors.defaultPicture} />
        </div>

        {/* Full Name & Username side-by-side so Signup fits cleanly without scroll */}
        <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
          <div className="min-w-0">
            <label
              htmlFor="signup-fullname"
              className="block text-[11px] font-medium text-muted-foreground"
            >
              Full name
            </label>
            <div
              className={`relative border-b transition-colors ${
                errors.fullname
                  ? "border-destructive"
                  : "border-gray-200 focus-within:border-myGreenMD dark:border-white/15 dark:focus-within:border-myGreenMD"
              }`}
            >
              <User className="pointer-events-none absolute top-1/2 left-0.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="signup-fullname"
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                value={fullname}
                maxLength={50}
                disabled={isPending}
                onChange={(e) => setFullname(e.target.value)}
                aria-invalid={Boolean(errors.fullname)}
                className={INPUT_CLASS}
              />
              {isFullnameValid && !errors.fullname && (
                <CheckCircle2
                  className="pointer-events-none absolute top-1/2 right-0.5 size-3.5 -translate-y-1/2 text-myGreenMD"
                  aria-hidden="true"
                />
              )}
            </div>
            <FieldError message={errors.fullname} />
          </div>

          <div className="min-w-0">
            <label
              htmlFor="signup-username"
              className="block text-[11px] font-medium text-muted-foreground"
            >
              Username
            </label>
            <div
              className={`relative border-b transition-colors ${
                errors.username
                  ? "border-destructive"
                  : "border-gray-200 focus-within:border-myGreenMD dark:border-white/15 dark:focus-within:border-myGreenMD"
              }`}
            >
              <AtSign className="pointer-events-none absolute top-1/2 left-0.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="signup-username"
                type="text"
                autoComplete="username"
                placeholder="johndoe"
                value={username}
                maxLength={20}
                disabled={isPending}
                onChange={(e) => setUsername(e.target.value)}
                aria-invalid={Boolean(errors.username)}
                className={INPUT_CLASS}
              />
              {isUsernameValid && !errors.username && (
                <CheckCircle2
                  className="pointer-events-none absolute top-1/2 right-0.5 size-3.5 -translate-y-1/2 text-myGreenMD"
                  aria-hidden="true"
                />
              )}
            </div>
            <FieldError message={errors.username} />
          </div>
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="signup-email"
            className="block text-[11px] font-medium text-muted-foreground"
          >
            Email address
          </label>
          <div
            className={`relative border-b transition-colors ${
              errors.email
                ? "border-destructive"
                : "border-gray-200 focus-within:border-myGreenMD dark:border-white/15 dark:focus-within:border-myGreenMD"
            }`}
          >
            <Mail className="pointer-events-none absolute top-1/2 left-0.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              disabled={isPending}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(errors.email)}
              className={INPUT_CLASS}
            />
            {isEmailValid && !errors.email && (
              <CheckCircle2
                className="pointer-events-none absolute top-1/2 right-0.5 size-3.5 -translate-y-1/2 text-myGreenMD"
                aria-hidden="true"
              />
            )}
          </div>
          <FieldError message={errors.email} />
        </div>

        {/* Password + Live Requirements Checklist */}
        <div>
          <label
            htmlFor="signup-password"
            className="block text-[11px] font-medium text-muted-foreground"
          >
            Password
          </label>
          <div
            className={`relative border-b transition-colors ${
              errors.password
                ? "border-destructive"
                : "border-gray-200 focus-within:border-myGreenMD dark:border-white/15 dark:focus-within:border-myGreenMD"
            }`}
          >
            <Lock className="pointer-events-none absolute top-1/2 left-0.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="••••••••••••"
              value={password}
              disabled={isPending}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(errors.password)}
              className={INPUT_CLASS}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              disabled={isPending}
              className="absolute top-1/2 right-0 -translate-y-1/2 cursor-pointer p-1 text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          <FieldError message={errors.password} />

          {/* Compact live password rules matching reference checklist */}
          <ul className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 text-[11px]">
            {passwordRules.map((rule) => (
              <li
                key={rule.label}
                className={`inline-flex items-center gap-1 transition-colors ${
                  rule.met
                    ? "font-medium text-myGreenMD"
                    : "text-muted-foreground"
                }`}
              >
                {rule.met ? (
                  <Check className="size-3 shrink-0" aria-hidden="true" />
                ) : (
                  <span
                    className="mx-1 size-1 shrink-0 rounded-full bg-current opacity-60"
                    aria-hidden="true"
                  />
                )}
                <span>{rule.label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Terms */}
        <div>
          <label
            htmlFor="signup-terms"
            className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none"
          >
            <input
              id="signup-terms"
              type="checkbox"
              checked={agreed}
              disabled={isPending}
              onChange={(e) => setAgreed(e.target.checked)}
              className="size-4 shrink-0 cursor-pointer rounded border-input accent-myGreenMD"
            />
            <span>
              I agree to the{" "}
              <NavLink
                to="#"
                className="font-medium text-foreground underline-offset-4 hover:text-myGreenMD hover:underline"
              >
                Terms of Service
              </NavLink>{" "}
              &amp;{" "}
              <NavLink
                to="#"
                className="font-medium text-foreground underline-offset-4 hover:text-myGreenMD hover:underline"
              >
                Privacy Policy
              </NavLink>
            </span>
          </label>
          <FieldError message={errors.agreed} />
        </div>

        <div className="pt-1">
          <Button
            type="submit"
            disabled={isPending}
            className="h-10 w-full cursor-pointer justify-between px-4 font-semibold"
          >
            <span>{isPending ? "Creating account..." : "Sign Up"}</span>
            {isPending ? (
              <Spinner />
            ) : (
              <ArrowRight className="size-4" />
            )}
          </Button>
        </div>
      </form>
    </AuthShell>
  );
}

export default SignUpForm;
