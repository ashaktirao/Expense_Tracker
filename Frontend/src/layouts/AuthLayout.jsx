import { Outlet } from "react-router";

function AuthLayout() {
  return (
    <div className="min-h-dvh w-full bg-white font-nunito text-foreground dark:bg-[#090b0a]">
      <Outlet />
    </div>
  );
}

export default AuthLayout;
