import { useNavigate } from "react-router";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";

function About() {
  const navigate = useNavigate();

  const values = [
    {
      icon: Target,
      title: "Clarity first",
      description:
        "See where your money goes with a simple view of your spending, budgets, and progress.",
    },
    {
      icon: ShieldCheck,
      title: "Private by design",
      description:
        "Your financial habits belong to you. XseTrack keeps the experience focused and secure.",
    },
    {
      icon: Sparkles,
      title: "Built for real life",
      description:
        "From everyday purchases to long-term goals, stay organized without adding more complexity.",
    },
  ];

  const benefits = [
    "Track expenses in one organized place",
    "Understand spending patterns at a glance",
    "Set budgets that support your goals",
  ];

  return (
    <main className="w-full flex-1 bg-gray-50 dark:bg-black">
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:space-y-16 sm:px-6 sm:py-12 lg:px-8 xl:max-w-7xl">
        {/* Hero Split */}
        <section className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="min-w-0 space-y-5">
            <div className="flex items-center gap-2">
              <span className="h-0.5 w-6 rounded-full bg-myGreenMD" />
              <p className="text-xs font-semibold tracking-[0.18em] text-myGreenMD uppercase">
                About XseTrack
              </p>
            </div>

            <h1 className="font-poppins text-3xl leading-tight font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl dark:text-white">
              Make every financial decision{" "}
              <span className="text-myGreenMD">feel simpler.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              XseTrack helps you turn day-to-day spending into a clearer
              financial picture. We bring expense tracking, budgets, and
              meaningful insights together so you can move forward with
              confidence.
            </p>

            <Button
              type="button"
              size="lg"
              onClick={() => navigate("/authentication/register")}
              className="group h-11 w-full cursor-pointer bg-myGreenMD px-6 text-sm font-semibold text-white hover:bg-myGreenLG sm:w-auto"
            >
              Start tracking for free
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Button>
          </div>

          <div className="min-w-0">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7 lg:p-8 dark:border-sidebar-border dark:bg-sidebar">
              <div className="mb-6 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground sm:text-sm">
                    Your money, in view
                  </p>
                  <p className="mt-1 font-poppins text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">
                    Better habits
                  </p>
                </div>
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-myGreenMD/10 text-myGreenMD">
                  <BarChart3 className="size-6" />
                </div>
              </div>

              <div className="space-y-3">
                {[
                  ["Track", "Know where it goes"],
                  ["Plan", "Spend with intention"],
                  ["Grow", "Reach your goals"],
                ].map(([label, description]) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 rounded-xl border border-gray-200/80 bg-gray-50/70 p-3 sm:gap-4 sm:p-4 dark:border-sidebar-border dark:bg-black/30"
                  >
                    <CheckCircle2 className="size-5 shrink-0 text-myGreenMD" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {label}
                      </p>
                      <p className="text-xs text-muted-foreground sm:text-sm">
                        {description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section>
          <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
            <h2 className="font-poppins text-2xl font-bold text-gray-900 sm:text-3xl lg:text-4xl dark:text-white">
              A calmer way to manage money
            </h2>
            <p className="mt-2.5 text-sm text-muted-foreground sm:text-base">
              We believe personal finance tools should help you feel in control,
              not overwhelmed.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
            {values.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 transition-colors hover:border-gray-300 sm:p-6 dark:border-sidebar-border dark:bg-sidebar dark:hover:border-white/20"
              >
                <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-myGreenMD/10 text-myGreenMD">
                  <Icon className="size-5" />
                </div>
                <h3 className="font-poppins text-base font-semibold text-gray-900 sm:text-lg dark:text-white">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-myGreenMD/20 bg-[#163f29] p-6 text-white sm:gap-8 sm:p-8 md:grid-cols-[1fr_auto] lg:p-10 dark:bg-[#10261b]">
          <div className="min-w-0">
            <h2 className="font-poppins text-2xl font-bold sm:text-3xl">
              Small steps add up.
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-green-100/90 sm:text-base">
              Start with a clearer view of today and build toward the financial
              future you want.
            </p>
            <ul className="mt-5 grid gap-2.5 text-sm text-green-50 sm:grid-cols-2 md:grid-cols-1">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 shrink-0 text-myGreenSM" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <Button
            type="button"
            size="lg"
            onClick={() => navigate("/authentication/register")}
            className="h-11 w-full cursor-pointer bg-white px-6 text-sm font-semibold text-[#14570f] hover:bg-gray-100 md:w-auto"
          >
            Create your account
          </Button>
        </section>

        <footer className="border-t border-border pt-6 text-center text-xs text-muted-foreground sm:pt-8 sm:text-sm">
          Built to help you spend smarter and plan with confidence.
        </footer>
      </div>
    </main>
  );
}

export default About;
