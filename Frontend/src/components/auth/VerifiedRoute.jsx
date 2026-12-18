import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router";
import { Loader2, MailCheck, Settings, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useAuthUser";
import VerifyEmailDialog from "./VerifyEmailDialog";

function VerifiedRoute() {
  const { data: user, isLoading } = useCurrentUser();
  const location = useLocation();
  const navigate = useNavigate();

  const [dialogOpen, setDialogOpen] = useState(true);
  const isUnverified = Boolean(user && !user.isVerified);

  // Re-open the verification prompt whenever an unverified user navigates to a gated route
  useEffect(() => {
    if (isUnverified) {
      setDialogOpen(true);
    }
  }, [location.pathname, isUnverified]);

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

  if (!user.isVerified) {
    return (
      <>
        <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-11 sm:py-12">
          <div className="flex flex-col items-center rounded-xl border border-gray-200 bg-white px-4 py-8 text-center sm:px-6 sm:py-12 dark:border-sidebar-border dark:bg-sidebar">
            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <ShieldAlert className="size-6" />
            </div>

            <h1 className="font-poppins text-lg font-semibold text-gray-900 sm:text-xl dark:text-white">
              Email verification required
            </h1>

            <p className="mt-2 max-w-md text-sm break-words text-muted-foreground">
              Your account (
              <span className="font-medium break-all text-foreground">
                {user.email}
              </span>
              ) is not verified yet. Verify your email address to access
              Dashboard, Expenses, Categories, and Budgets.
            </p>

            <div className="mt-6 flex w-full flex-col items-center justify-center gap-2.5 sm:w-auto sm:flex-row sm:gap-3">
              <Button
                size="sm"
                onClick={() => setDialogOpen(true)}
                className="w-full sm:w-auto"
              >
                <MailCheck className="size-3.5" />
                Verify email
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/settings")}
                className="w-full sm:w-auto"
              >
                <Settings className="size-3.5" />
                Account settings
              </Button>
            </div>
          </div>
        </div>

        <VerifyEmailDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          email={user.email}
          title="Verify your email to continue"
          description="You must verify your email address before accessing Expenses, Categories, Dashboard, and Budgets."
        />
      </>
    );
  }

  return <Outlet />;
}

export default VerifiedRoute;
