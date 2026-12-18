import { NavLink, useNavigate } from "react-router";
import { Moon, Sun } from "lucide-react";
import useTheme from "../../../hooks/useTheme.js";
import PublicSidebar from "./PublicSidebar.jsx";
import Logo from "../../customUI/Logo.jsx";
import { Button } from "@/components/ui/button";

function PublicNavbar() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { label: "About", to: "/about" },
    { label: "Contact Us", to: "/contact" },
  ];

  const linkClassName = ({ isActive }) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? "bg-myGreenMD/10 text-myGreenMD font-semibold"
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
    }`;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/95 backdrop-blur-sm dark:border-sidebar-border dark:bg-sidebar/95">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2">
          <PublicSidebar />
          <Logo className="text-lg sm:text-2xl" />
        </div>

        <nav
          className="flex items-center gap-1 sm:gap-2"
          aria-label="Main navigation"
        >
          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClassName}>
                {item.label}
              </NavLink>
            ))}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="cursor-pointer rounded-lg text-muted-foreground hover:text-foreground md:ml-1"
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
          >
            {theme === "light" ? (
              <Moon className="size-4" />
            ) : (
              <Sun className="size-4" />
            )}
          </Button>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigate("/authentication/login")}
            className="cursor-pointer font-medium"
          >
            Sign In
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => navigate("/authentication/register")}
            className="cursor-pointer bg-myGreenMD px-4 font-semibold text-white hover:bg-myGreenLG"
          >
            Sign Up
          </Button>
        </div>
      </div>
    </header>
  );
}

export default PublicNavbar;
