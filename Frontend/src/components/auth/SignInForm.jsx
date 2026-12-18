import { NavLink } from "react-router";
import {
  ArrowRight,
  AtSign,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react";
import AuthShell, { FieldError } from "./AuthShell.jsx";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { loginSchema } from "@/validations/user.validation";

const INPUT_CLASS =
  "h-10 w-full min-w-0 bg-transparent pl-8 pr-8 text-sm text-foreground caret-foreground placeholder:text-muted-foreground/70 outline-none";

function SignInForm({
  username,
  setUsername,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  errors = {},
  isPending = false,
  onSubmitHandler,
}) {
  const isUsernameValid = loginSchema.shape.username.safeParse(username).success;

  return (
    <AuthShell
      mode="login"
      title="Sign In"
      subtitle="Welcome back. Access your expenses, categories, and insights."
      switchText="New to XseTrack?"
      switchLabel="Sign up"
      switchTo="/authentication/register"
      showcaseTitle="Your finances, organized"
      showcaseBody="Every expense, custom category, and payment mode stays synced and private in one workspace."
    >
      <form onSubmit={onSubmitHandler} className="space-y-5" noValidate>
        {/* Username */}
        <div>
          <label
            htmlFor="signin-username"
            className="block text-xs font-medium text-muted-foreground"
          >
            Username
          </label>
          <div
            className={`relative mt-1 border-b transition-colors ${
              errors.username
                ? "border-destructive"
                : "border-gray-200 focus-within:border-myGreenMD dark:border-white/15 dark:focus-within:border-myGreenMD"
            }`}
          >
            <AtSign className="pointer-events-none absolute top-1/2 left-0.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="signin-username"
              type="text"
              autoComplete="username"
              placeholder="yourusername"
              value={username}
              disabled={isPending}
              onChange={(e) => setUsername(e.target.value)}
              aria-invalid={Boolean(errors.username)}
              className={INPUT_CLASS}
            />
            {isUsernameValid && !errors.username && (
              <CheckCircle2
                className="pointer-events-none absolute top-1/2 right-0.5 size-4 -translate-y-1/2 text-myGreenMD"
                aria-hidden="true"
              />
            )}
          </div>
          <FieldError message={errors.username} />
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="signin-password"
              className="block text-xs font-medium text-muted-foreground"
            >
              Password
            </label>
            <NavLink
              to="/authentication/forgot-password"
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-myGreenMD hover:underline"
            >
              Forgot password?
            </NavLink>
          </div>
          <div
            className={`relative mt-1 border-b transition-colors ${
              errors.password
                ? "border-destructive"
                : "border-gray-200 focus-within:border-myGreenMD dark:border-white/15 dark:focus-within:border-myGreenMD"
            }`}
          >
            <Lock className="pointer-events-none absolute top-1/2 left-0.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="signin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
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
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            disabled={isPending}
            className="h-10 w-full cursor-pointer justify-between px-4 font-semibold"
          >
            <span>{isPending ? "Signing in..." : "Sign In"}</span>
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

export default SignInForm;
