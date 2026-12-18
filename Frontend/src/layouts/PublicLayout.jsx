import { Outlet } from "react-router";
import PublicNavbar from "../components/layout/public/PublicNavbar.jsx";

function PublicLayout() {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-gray-50 font-nunito text-foreground dark:bg-black">
      <PublicNavbar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  );
}

export default PublicLayout;
