import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router";
import {
  Camera,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Trash2,
  BadgeCheck,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  useCurrentUser,
  useUpdateUser,
  useChangePassword,
  useDeleteUser,
  useLogoutUser,
} from "@/hooks/useAuthUser";
import {
  updateProfileSchema,
  changePasswordSchema,
} from "@/validations/user.validation";
import VerifyEmailDialog, {
  OtpVerificationForm,
} from "@/components/auth/VerifyEmailDialog";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getInitials(name = "") {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

// ---------------------------------------------------------------------------
// Layout shell shared by all three sections
// ---------------------------------------------------------------------------

function SettingsSection({ title, description, children }) {
  return (
    <section className="grid min-w-0 gap-4 md:grid-cols-[1fr_2fr] md:gap-6">
      <div className="min-w-0 space-y-1 md:pt-1">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          {title}
        </h2>
        {description && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-6 dark:border-sidebar-border dark:bg-sidebar">
        {children}
      </div>
    </section>
  );
}

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1 text-xs text-destructive" role="alert">
      {message}
    </p>
  );
}

// ---------------------------------------------------------------------------
// Email verification section (only rendered when user is unverified)
// ---------------------------------------------------------------------------

function VerificationSection({ user }) {
  return (
    <SettingsSection
      title="Email verification"
      description="Your account is unverified. Access to Dashboard, Expenses, Categories, and Budgets is restricted until you verify your email."
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-xs text-destructive dark:bg-destructive/10">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          <p className="leading-relaxed">
            Generate an OTP when you are ready, then enter the 6-digit code sent
            to your email address to verify your account.
          </p>
        </div>

        <OtpVerificationForm email={user?.email} />
      </div>
    </SettingsSection>
  );
}

// ---------------------------------------------------------------------------
// Profile section
// ---------------------------------------------------------------------------

function ProfileSection({ user, onEmailChanged }) {
  const { mutate, isPending } = useUpdateUser();
  const fileRef = useRef(null);

  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({ fullname: "", username: "", email: "" });
  const [errors, setErrors] = useState({});
  const [dirty, setDirty] = useState(false);

  // Populate form once user data arrives (or changes)
  useEffect(() => {
    if (user) {
      setForm({
        fullname: user.fullname ?? "",
        username: user.username ?? "",
        email: user.email ?? "",
      });
      setDirty(false);
    }
  }, [user]);

  function setField(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
    setDirty(true);
  }

  function handleFileChange(e) {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
    setDirty(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const result = updateProfileSchema.safeParse(form);
    if (!result.success) {
      const fe = result.error.flatten().fieldErrors;
      setErrors({
        fullname: fe.fullname?.[0],
        username: fe.username?.[0],
        email: fe.email?.[0],
      });
      return;
    }

    const emailChanged =
      form.email.trim().toLowerCase() !== (user?.email ?? "").toLowerCase();

    const fd = new FormData();
    fd.append("fullname", form.fullname);
    fd.append("username", form.username);
    fd.append("email", form.email);
    if (file) fd.append("defaultPicture", file);

    mutate(fd, {
      onSuccess: () => {
        setDirty(false);
        setFile(null);
        setPreview(null);
        if (emailChanged) {
          onEmailChanged?.(form.email.trim().toLowerCase());
        }
      },
    });
  }

  const avatarSrc = preview ?? user?.defaultPicture;
  const initials = getInitials(user?.fullname || user?.username || "");

  return (
    <SettingsSection
      title="Profile"
      description="Your display name, username, and the email address tied to your account."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Avatar row */}
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt=""
                className="size-16 rounded-full object-cover ring-2 ring-border"
              />
            ) : (
              <span className="flex size-16 items-center justify-center rounded-full bg-primary text-lg font-semibold text-primary-foreground ring-2 ring-border">
                {initials || "?"}
              </span>
            )}

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Change avatar"
            >
              <Camera className="size-3" />
            </button>

            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
              {user?.fullname || user?.username || "Your name"}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              @{user?.username}
            </p>
            {user?.isVerified ? (
              <span className="mt-1 inline-flex items-center gap-1 text-xs text-myGreenMD">
                <BadgeCheck className="size-3" />
                Verified
              </span>
            ) : (
              <span className="mt-1 inline-flex items-center gap-1 text-xs text-destructive">
                <ShieldAlert className="size-3" />
                Email not verified
              </span>
            )}
          </div>
        </div>

        <Separator />

        {/* Fields */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="settings-fullname">Full name</Label>
            <Input
              id="settings-fullname"
              value={form.fullname}
              maxLength={50}
              placeholder="John Doe"
              onChange={(e) => setField("fullname", e.target.value)}
              aria-invalid={Boolean(errors.fullname)}
            />
            <FieldError message={errors.fullname} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-username">Username</Label>
            <Input
              id="settings-username"
              value={form.username}
              maxLength={20}
              placeholder="johndoe"
              onChange={(e) => setField("username", e.target.value)}
              aria-invalid={Boolean(errors.username)}
            />
            <FieldError message={errors.username} />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="settings-email">Email address</Label>
            <Input
              id="settings-email"
              type="email"
              value={form.email}
              placeholder="you@example.com"
              onChange={(e) => setField("email", e.target.value)}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email ? (
              <FieldError message={errors.email} />
            ) : (
              <p className="text-xs text-muted-foreground">
                Changing your email will require re-verification.
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isPending || !dirty}
            size="sm"
            className="w-full sm:w-auto"
          >
            {isPending && <Spinner data-icon="inline-start" />}
            Save changes
          </Button>
        </div>
      </form>
    </SettingsSection>
  );
}

// ---------------------------------------------------------------------------
// Password section
// ---------------------------------------------------------------------------

const PASSWORD_FIELDS = [
  { name: "oldPassword", label: "Current password" },
  { name: "newPassword", label: "New password" },
  { name: "confirmPassword", label: "Confirm new password" },
];

function PasswordSection() {
  const { mutate, isPending } = useChangePassword();

  const [form, setForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [show, setShow] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [errors, setErrors] = useState({});

  function setField(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  }

  function toggleShow(name) {
    setShow((s) => ({ ...s, [name]: !s[name] }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (form.newPassword !== form.confirmPassword) {
      setErrors({ confirmPassword: "Passwords do not match" });
      return;
    }

    const result = changePasswordSchema.safeParse({
      oldPassword: form.oldPassword,
      newPassword: form.newPassword,
    });

    if (!result.success) {
      const fe = result.error.flatten().fieldErrors;
      setErrors({
        oldPassword: fe.oldPassword?.[0],
        newPassword: fe.newPassword?.[0],
      });
      return;
    }

    mutate(
      { oldPassword: form.oldPassword, newPassword: form.newPassword },
      {
        onSuccess: () => {
          setForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
          setErrors({});
        },
      },
    );
  }

  const allFilled =
    form.oldPassword && form.newPassword && form.confirmPassword;

  return (
    <SettingsSection
      title="Password"
      description="Use a strong password with at least 8 characters, mixing uppercase, lowercase, and numbers."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {PASSWORD_FIELDS.map(({ name, label }) => (
          <div key={name} className="space-y-1.5">
            <Label htmlFor={`settings-${name}`}>{label}</Label>
            <div className="relative">
              <Input
                id={`settings-${name}`}
                type={show[name] ? "text" : "password"}
                value={form[name]}
                placeholder="••••••••"
                className="pr-9"
                onChange={(e) => setField(name, e.target.value)}
                aria-invalid={Boolean(errors[name])}
              />
              <button
                type="button"
                onClick={() => toggleShow(name)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                aria-label={show[name] ? "Hide password" : "Show password"}
              >
                {show[name] ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            <FieldError message={errors[name]} />
          </div>
        ))}

        <div className="flex justify-end pt-1">
          <Button
            type="submit"
            disabled={isPending || !allFilled}
            size="sm"
            className="w-full sm:w-auto"
          >
            {isPending && <Spinner data-icon="inline-start" />}
            Update password
          </Button>
        </div>
      </form>
    </SettingsSection>
  );
}

// ---------------------------------------------------------------------------
// Danger zone section
// ---------------------------------------------------------------------------

function DangerZoneSection({ user }) {
  const { mutate: logout, isPending: loggingOut } = useLogoutUser();
  const { mutate: deleteAccount, isPending: deleting } = useDeleteUser();

  const [confirmText, setConfirmText] = useState("");
  const [open, setOpen] = useState(false);

  const expectedText = user?.username ?? "";
  const canDelete = confirmText === expectedText && expectedText.length > 0;

  function handleOpenChange(next) {
    setOpen(next);
    if (!next) setConfirmText("");
  }

  return (
    <SettingsSection
      title="Danger zone"
      description="Permanent actions that cannot be undone. Proceed with caution."
    >
      <div className="space-y-3">
        {/* Sign out */}
        <div className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              Sign out
            </p>
            <p className="text-xs text-muted-foreground">
              End your current session and return to the login screen.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => logout()}
            disabled={loggingOut}
            className="w-full shrink-0 sm:w-auto"
          >
            {loggingOut ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <LogOut className="size-3.5" />
            )}
            Sign out
          </Button>
        </div>

        {/* Delete account */}
        <div className="flex flex-col gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-destructive/30 dark:bg-destructive/10">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-destructive">
              Delete account
            </p>
            <p className="text-xs text-muted-foreground">
              Permanently remove your account, all expenses, and categories.
              This cannot be undone.
            </p>
          </div>

          <AlertDialog open={open} onOpenChange={handleOpenChange}>
            <AlertDialogTrigger
              render={
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full shrink-0 sm:w-auto"
                />
              }
            >
              <Trash2 className="size-3.5" />
              Delete account
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete your account, all your expenses,
                  and your custom categories. This action{" "}
                  <span className="font-medium text-foreground">
                    cannot be undone
                  </span>
                  .
                </AlertDialogDescription>
              </AlertDialogHeader>

              <div className="space-y-1.5 py-1">
                <Label
                  htmlFor="settings-delete-confirm"
                  className="text-xs font-normal text-muted-foreground"
                >
                  Type{" "}
                  <span className="font-semibold text-foreground">
                    {expectedText}
                  </span>{" "}
                  to confirm
                </Label>
                <Input
                  id="settings-delete-confirm"
                  value={confirmText}
                  placeholder={expectedText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  autoComplete="off"
                />
              </div>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  disabled={!canDelete || deleting}
                  onClick={() => deleteAccount()}
                  className="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-40"
                >
                  {deleting && <Spinner data-icon="inline-start" />}
                  Yes, delete my account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </SettingsSection>
  );
}

// ---------------------------------------------------------------------------
// Page root
// ---------------------------------------------------------------------------

function Settings() {
  const { data: user, isLoading } = useCurrentUser();
  const [verifyDialogOpen, setVerifyDialogOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/authentication/login" replace />;
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl px-4 py-6 sm:px-11 sm:py-8">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="font-poppins text-2xl font-bold text-gray-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account information and preferences.
        </p>
      </div>

      {/* Sections */}
      <div className="space-y-8">
        {!user.isVerified && (
          <>
            <VerificationSection user={user} />
            <Separator />
          </>
        )}

        <ProfileSection
          user={user}
          onEmailChanged={() => setVerifyDialogOpen(true)}
        />

        <Separator />

        <PasswordSection />

        <Separator />

        <DangerZoneSection user={user} />
      </div>

      <VerifyEmailDialog
        open={verifyDialogOpen}
        onOpenChange={setVerifyDialogOpen}
        email={user.email}
        title="Verify your new email"
        description="Your email was updated and your account is now unverified. Generate an OTP and enter the 6-digit code to restore access to Expenses, Categories, Dashboard, and Budgets."
      />
    </div>
  );
}

export default Settings;
