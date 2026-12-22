import { Component, StrictMode } from "react";
import "./index.css";
import PublicLayout from "./layouts/PublicLayout.jsx";
import Home from "./pages/public/Home.jsx";
import About from "./pages/public/About.jsx";
import Contact from "./pages/public/Contact.jsx";

import AppLayout from "./layouts/AppLayout.jsx";
import Dashboard from "./pages/app/Dashboard.jsx";
import Expenses from "./pages/app/Expenses.jsx";
import Categories from "./pages/app/Categories.jsx";
import Budgets from "./pages/app/Budgets.jsx";
import Settings from "./pages/app/Settings";
import Support from "./pages/app/Support.jsx";

import AuthLayout from "./layouts/AuthLayout.jsx";
import SignUp from "./pages/auth/SignUp.jsx";
import SignIn from "./pages/auth/SignIn.jsx";
import EmailVerification from "./pages/auth/EmailVerification.jsx";
import VerifiedRoute from "./components/auth/VerifiedRoute.jsx";

import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";
import { ThemeProvider } from "./contexts/ThemeContext.jsx";
import { TooltipProvider } from "./components/ui/tooltip.jsx";

const queryClient = new QueryClient();

export const router = createBrowserRouter([
  {
    Component: PublicLayout,
    children: [
      {
        index: true,
        Component: Home,
      },
      {
        path: "about",
        Component: About,
      },
      {
        path: "contact",
        Component: Contact,
      },
    ],
  },
  {
    path: "authentication",
    Component: AuthLayout,
    children: [
      {
        path: "login",
        Component: SignIn,
      },
      {
        path: "register",
        Component: SignUp,
      },
      {
        path: "register/email-verification",
        Component: EmailVerification,
      },
    ],
  },
  {
    Component: AppLayout,
    children: [
      {
        Component: VerifiedRoute,
        children: [
          {
            path: "dashboard",
            Component: Dashboard,
          },
          {
            path: "expenses",
            Component: Expenses,
          },
          {
            path: "categories",
            Component: Categories,
          },
          {
            path: "budgets",
            Component: Budgets,
          },
        ],
      },
      {
        path: "settings",
        Component: Settings,
      },
      {
        path: "support",
        Component: Support,
      },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <TooltipProvider>
        <QueryClientProvider client={queryClient}>
          <ToastContainer theme="light" />
          <RouterProvider router={router} />
        </QueryClientProvider>
      </TooltipProvider>
    </ThemeProvider>
  </StrictMode>,
);
