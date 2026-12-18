import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  ArrowRight,
  CheckCircle2,
  LayoutGrid,
  LineChart,
  Lock,
  PiggyBank,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { getUser } from "../../api/user.api.js";
import Loader from "../../components/customUI/Loader.jsx";
import FinanceVisual from "../../components/customUI/FinanceVisual.jsx";
import { Button } from "@/components/ui/button";

function Home() {
  const navigate = useNavigate();

  const { data, isPending } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getUser,
    retry: false,
  });

  useEffect(() => {
    if (data) {
      toast.success(`Welcome back, ${data?.user?.username}!`);
      navigate("/dashboard");
    }
  }, [data, navigate]);

  const features = [
    {
      icon: Wallet,
      title: "Track Expenses",
      description:
        "Monitor all your expenses in one place with detailed categorization",
    },
    {
      icon: LineChart,
      title: "Visual Analytics",
      description:
        "Beautiful charts and graphs to understand your spending patterns",
    },
    {
      icon: PiggyBank,
      title: "Budget Management",
      description:
        "Set budgets and get alerts when you're about to exceed limits",
    },
    {
      icon: LayoutGrid,
      title: "Smart Categories",
      description:
        "Organize expenses with customizable categories for better insights",
    },
    {
      icon: TrendingUp,
      title: "Financial Reports",
      description:
        "Generate comprehensive reports to analyze your financial health",
    },
    {
      icon: CheckCircle2,
      title: "Goal Tracking",
      description:
        "Set and track financial goals to achieve your savings objectives",
    },
  ];

  const stats = [
    {
      label: "Active Users",
      value: "10K+",
    },
    {
      label: "Expenses Tracked",
      value: "500K+",
    },
    {
      label: "Money Saved",
      value: "$2M+",
    },
  ];

  if (isPending) {
    return <Loader text="Loading..." />;
  }

  return (
    <main className="w-full flex-1 bg-gray-50 dark:bg-black">
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:space-y-16 sm:px-6 sm:py-12 lg:px-8 xl:max-w-7xl">
        {/* Hero Section */}
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Left Content */}
          <div className="min-w-0 space-y-6">
            <div className="space-y-3">
              <h1 className="font-poppins text-3xl leading-tight font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl dark:text-white">
                Take Control of Your{" "}
                <span className="text-myGreenMD">Finances</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Smart expense tracking and budget management to help you achieve
                your financial goals
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:gap-4">
              <Button
                type="button"
                size="lg"
                onClick={() => navigate("/authentication/register")}
                className="group h-11 w-full cursor-pointer bg-myGreenMD px-6 text-sm font-semibold text-white hover:bg-myGreenLG sm:w-auto"
              >
                Get Started
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => navigate("/authentication/login")}
                className="h-11 w-full cursor-pointer px-6 text-sm font-semibold sm:w-auto"
              >
                Sign In
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-myGreenMD" />
                <span className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">Free</span> to
                  use
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-myGreenMD" />
                <span className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">Secure</span>{" "}
                  &amp; Private
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-myGreenMD" />
                <span className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">Always</span>{" "}
                  Updated
                </span>
              </div>
            </div>
          </div>

          {/* Right Visual */}
          <div className="min-w-0 p-3 sm:p-5 ">
            <FinanceVisual />
          </div>
        </section>

        {/* Statistics Section */}
        <section aria-label="Highlights">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 sm:p-6 dark:border-sidebar-border dark:bg-sidebar"
              >
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-myGreenMD" />
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {stat.label}
                  </p>
                </div>
                <p className="mt-2 font-poppins text-3xl font-bold tracking-tight text-gray-900 tabular-nums sm:text-4xl dark:text-white">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section>
          <div className="mb-8 space-y-2 text-center sm:mb-10">
            <h2 className="font-poppins text-2xl font-bold text-gray-900 sm:text-3xl lg:text-4xl dark:text-white">
              Powerful Features
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base lg:text-lg">
              Everything you need to manage your finances effectively
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
            {features.map((feature) => {
              const IconComponent = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 transition-colors hover:border-gray-300 sm:p-6 dark:border-sidebar-border dark:bg-sidebar dark:hover:border-white/20"
                >
                  <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-myGreenMD/10 text-myGreenMD">
                    <IconComponent className="size-5" />
                  </div>
                  <h3 className="font-poppins text-base font-semibold text-gray-900 sm:text-lg dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Locked Features Notice */}
        <section>
          <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-7 dark:border-sidebar-border dark:bg-sidebar">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-myGreenMD/10 text-myGreenMD">
                <Lock className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-poppins text-base font-semibold text-gray-900 sm:text-lg dark:text-white">
                  Premium Features Unlocked After Sign Up
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  All advanced features like detailed analytics, budget
                  management, and financial reports are available after you
                  create an account and log in.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section>
          <div className="rounded-2xl border border-myGreenMD/20 bg-[#163f29] p-6 text-center text-white sm:p-10 lg:p-12 dark:bg-[#10261b]">
            <h2 className="font-poppins text-2xl font-bold sm:text-3xl lg:text-4xl">
              Ready to Manage Your Finances?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-green-100/90 sm:text-base lg:text-lg">
              Join thousands of users who are taking control of their financial
              future with XseTrack
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:mt-8 sm:flex-row sm:gap-4">
              <Button
                type="button"
                size="lg"
                onClick={() => navigate("/authentication/register")}
                className="h-11 w-full cursor-pointer bg-white px-6 text-sm font-semibold text-[#14570f] hover:bg-gray-100 sm:w-auto"
              >
                Create Free Account
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => navigate("/authentication/login")}
                className="h-11 w-full cursor-pointer border-white/40 bg-transparent px-6 text-sm font-semibold text-white hover:bg-white/10 hover:text-white sm:w-auto"
              >
                Sign In
              </Button>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border pt-6 text-center text-xs text-muted-foreground sm:pt-8 sm:text-sm">
          <p>
            © 2026 XseTrack. All rights reserved. | Secure • Private • Open
            Source
          </p>
        </footer>
      </div>
    </main>
  );
}

export default Home;
