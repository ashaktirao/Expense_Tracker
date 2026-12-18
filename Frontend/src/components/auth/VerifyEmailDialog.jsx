import { useEffect, useId, useRef, useState } from "react";
import { Mail, Send } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useResendOtp, useVerifyUser } from "@/hooks/useAuthUser";
import { userOtpSchema } from "@/validations/user.validation";

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

function OtpVerificationForm({
  email,
  onVerified,
  secondaryAction = null,
}) {
  const [digits, setDigits] = useState(() => Array(OTP_LENGTH).fill(""));
  const [error, setError] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const fieldId = useId();
  const inputRefs = useRef([]);

  const { mutate: sendOtp, isPending: isSending } = useResendOtp();
  const { mutate: verifyEmail, isPending: isVerifying } = useVerifyUser({
    redirectTo: null,
  });

  // Reset fields if the target email changes (e.g. user updated email in Settings)
  useEffect(() => {
    setDigits(Array(OTP_LENGTH).fill(""));
    setError("");
    setOtpSent(false);
    setCooldown(0);
  }, [email]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function handleGenerateOtp() {
    setError("");
    sendOtp(undefined, {
      onSuccess: () => {
        setOtpSent(true);
        setCooldown(RESEND_COOLDOWN_SECONDS);
        setDigits(Array(OTP_LENGTH).fill(""));
        inputRefs.current[0]?.focus();
      },
    });
  }

  function handleDigitChange(index, rawValue) {
    const cleaned = rawValue.replace(/\D/g, "");
    if (!cleaned && rawValue !== "") return;

    const next = [...digits];
    next[index] = cleaned.slice(-1);
    setDigits(next);
    setError("");

    if (cleaned && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index, e) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;

    const next = Array(OTP_LENGTH).fill("");
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setDigits(next);
    setError("");

    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  }

  function handleSubmit(e) {
    e.preventDefault();
    const clientOtp = digits.join("");
    const parsed = userOtpSchema.safeParse({ clientOtp });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Enter all 6 digits");
      return;
    }

    setError("");
    verifyEmail(
      { clientOtp: parsed.data.clientOtp },
      {
        onSuccess: () => {
          setDigits(Array(OTP_LENGTH).fill(""));
          onVerified?.();
        },
        onError: (err) => {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Invalid or expired OTP",
          );
        },
      },
    );
  }

  const codeComplete = digits.every((d) => d !== "");

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Target email + explicit Generate/Send OTP trigger */}
      <div className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-muted/40 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          <Mail className="size-4 shrink-0 text-muted-foreground" />
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground">
              Verification email
            </p>
            <p className="truncate text-sm font-medium text-foreground">
              {email || "No email on file"}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleGenerateOtp}
          disabled={isSending || cooldown > 0 || !email}
          className="w-full shrink-0 sm:w-auto"
        >
          {isSending ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <Send className="size-3.5" />
          )}
          {cooldown > 0
            ? `Resend in ${cooldown}s`
            : otpSent
              ? "Resend OTP"
              : "Generate OTP"}
        </Button>
      </div>

      {otpSent && (
        <p className="text-xs text-muted-foreground">
          A 6-digit verification code has been sent to your email. Check your
          spam folder if it does not appear in your inbox.
        </p>
      )}

      {/* 6-digit OTP boxes */}
      <div className="space-y-2">
        <Label htmlFor={`${fieldId}-otp-0`}>Enter 6-digit OTP</Label>
        <div className="grid grid-cols-6 gap-1.5 sm:flex sm:justify-start sm:gap-2.5">
          {digits.map((digit, index) => (
            <input
              key={index}
              id={`${fieldId}-otp-${index}`}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              value={digit}
              onChange={(e) => handleDigitChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              aria-label={`OTP digit ${index + 1}`}
              aria-invalid={Boolean(error)}
              className="h-10 w-full max-w-11 rounded-lg border border-input bg-transparent text-center font-mono text-base font-semibold text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 sm:h-11 sm:w-11 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
            />
          ))}
        </div>
        {error && (
          <p className="text-xs text-destructive" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {secondaryAction}
        <Button
          type="submit"
          size="sm"
          disabled={isVerifying || !codeComplete}
          className="w-full sm:w-auto"
        >
          {isVerifying && <Spinner data-icon="inline-start" />}
          Verify email
        </Button>
      </div>
    </form>
  );
}

function VerifyEmailDialog({
  open,
  onOpenChange,
  email,
  title = "Verify your email",
  description = "Your account is currently unverified. Generate an OTP and enter the 6-digit code to verify your email.",
  onVerified,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <OtpVerificationForm
          email={email}
          onVerified={() => {
            onOpenChange(false);
            onVerified?.();
          }}
          secondaryAction={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="w-full sm:w-auto"
            >
              Close
            </Button>
          }
        />
      </DialogContent>
    </Dialog>
  );
}

export { OtpVerificationForm };
export default VerifyEmailDialog;
