import { NavLink, useNavigate } from "react-router";
import { Info, Mail, PanelsTopLeft, X } from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import Logo from "../../customUI/Logo.jsx";

function PublicSidebar() {
  const navigate = useNavigate();

  const navLinks = [
    { label: "About", to: "/about", icon: Info },
    { label: "Contact", to: "/contact", icon: Mail },
  ];

  return (
    <div className="flex md:hidden">
      <Drawer swipeDirection="left">
        <DrawerTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Open navigation menu"
              className="cursor-pointer rounded-lg text-muted-foreground hover:text-foreground"
            >
              <PanelsTopLeft className="size-5" />
            </Button>
          }
        />
        <DrawerContent className="w-[78%] max-w-xs border-gray-200 bg-white dark:border-sidebar-border dark:bg-sidebar">
          <DrawerHeader className="flex-row items-start justify-between gap-2 border-b border-border pb-3 text-left">
            <div className="space-y-1">
              <DrawerTitle>
                <DrawerClose
                  nativeButton={false}
                  render={<span className="inline-flex cursor-pointer" />}
                >
                  <Logo className="text-lg" />
                </DrawerClose>
              </DrawerTitle>
              <DrawerDescription className="text-xs leading-relaxed text-muted-foreground">
                Want to know more about XseTrack? Check out the pages below.
              </DrawerDescription>
            </div>

            <DrawerClose
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Close navigation menu"
                >
                  <X className="size-4" />
                </Button>
              }
            />
          </DrawerHeader>

          <nav className="flex-1 space-y-1.5 p-4" aria-label="Mobile navigation">
            {navLinks.map(({ label, to, icon: Icon }) => (
              <DrawerClose
                key={to}
                nativeButton={false}
                render={
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      `flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm transition-colors ${
                        isActive
                          ? "bg-myGreenMD/10 font-semibold text-myGreenMD"
                          : "font-medium text-foreground/85 hover:bg-muted hover:text-foreground"
                      }`
                    }
                  />
                }
              >
                <Icon className="size-4 shrink-0" />
                <span>{label}</span>
              </DrawerClose>
            ))}

            <div className="space-y-2 border-t border-border pt-4">
              <DrawerClose
                render={
                  <Button
                    type="button"
                    onClick={() => navigate("/authentication/register")}
                    className="h-10 w-full cursor-pointer bg-myGreenMD font-semibold text-white hover:bg-myGreenLG"
                  >
                    Get Started
                  </Button>
                }
              />
              <DrawerClose
                render={
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/authentication/login")}
                    className="h-10 w-full cursor-pointer"
                  >
                    Sign In
                  </Button>
                }
              />
            </div>
          </nav>

          <DrawerFooter className="border-t border-border pt-3">
            <DrawerClose
              render={
                <Button
                  type="button"
                  variant="ghost"
                  className="h-9 w-full cursor-pointer text-muted-foreground"
                >
                  Close
                </Button>
              }
            />
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export default PublicSidebar;
