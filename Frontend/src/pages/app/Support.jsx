import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router";
import { toast } from "react-toastify";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  HelpCircle,
  LayoutGrid,
  Loader2,
  Mail,
  MessageSquare,
  Receipt,
  Search,
  Send,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SelectOptions from "@/components/customUI/SelectOptions";
import { useCurrentUser } from "@/hooks/useAuthUser";
import { useSubmitSupportQuery } from "@/hooks/useSupport";

const SUPPORT_EMAIL = "ashaktirao@gmail.com";

const TOPIC_OPTIONS = [
  { label: "General question", value: "general" },
  { label: "Expenses & transactions", value: "expenses" },
  { label: "Categories & budgets", value: "categories" },
  { label: "Account & verification", value: "account" },
  { label: "Bug report", value: "bug" },
  { label: "Feature request", value: "feature" },
];

const QUICK_LINKS = [
  {
    title: "Expenses & tracking",
    description: "Add, edit, filter, or review your daily transactions.",
    to: "/expenses",
    icon: Receipt,
  },
  {
    title: "Categories & budgets",
    description: "Organize spending with custom categories and limits.",
    to: "/categories",
    icon: LayoutGrid,
  },
  {
    title: "Account & verification",
    description: "Update your profile, password, or verify your email.",
    to: "/settings",
    icon: ShieldCheck,
  },
];

const FAQ_ITEMS = [
  {
    id: "verify-email",
    question: "How do I verify my email address?",
    answer:
      "Open Settings from the sidebar and look for the Email verification section at the top. Click Generate OTP, check your inbox for the 6-digit code, and submit it to unlock Dashboard, Expenses, Categories, and Budgets.",
  },
  {
    id: "custom-categories",
    question: "How do I create or edit custom categories?",
    answer:
      "Go to the Categories page and click Add category. Predefined categories are shared defaults, while any custom category you create can be edited or deleted from its card menu.",
  },
  {
    id: "dashboard-filters",
    question: "Why are some expenses missing from my Dashboard?",
    answer:
      "Check the active date range preset (for example, This month or 7 days) and any selected category or payment method filters at the top of the Dashboard. Switch to All time or clear filters to view everything.",
  },
  {
    id: "password-profile",
    question: "How can I update my profile or change my password?",
    answer:
      "Visit Settings to update your full name, username, avatar, or email address, or scroll to the Password section to set a new password. Changing your email will require re-verifying the new address.",
  },
  {
    id: "data-privacy",
    question: "Who can see my expense data?",
    answer:
      "Your expenses, categories, and profile details are scoped to your authenticated account. Always log out when using a shared device.",
  },
];

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1 text-xs text-destructive" role="alert">
      {message}
    </p>
  );
}

function Support() {
  const { data: user, isLoading } = useCurrentUser();
  const { mutate: sendSupportQuery, isPending } = useSubmitSupportQuery();

  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "general",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);

  const [faqQuery, setFaqQuery] = useState("");
  const [openFaqId, setOpenFaqId] = useState(FAQ_ITEMS[0].id);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.fullname || user.username || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [user]);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return FAQ_ITEMS;
    return FAQ_ITEMS.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q),
    );
  }, [faqQuery]);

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

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = "Please enter your name";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address";
    }
    if (form.subject.trim().length < 3) {
      nextErrors.subject = "Please enter a short subject";
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = "Please describe your issue in at least 10 characters";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      topic: form.topic,
      subject: form.subject.trim(),
      message: form.message.trim(),
    };

    const topicLabel =
      TOPIC_OPTIONS.find((t) => t.value === payload.topic)?.label || "General";

    sendSupportQuery(payload, {
      onSuccess: () => {
        setSubmitted({
          ...payload,
          topic: topicLabel,
        });
        setForm((prev) => ({
          ...prev,
          topic: "general",
          subject: "",
          message: "",
        }));
        setErrors({});
      },
    });
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-8 sm:py-8 lg:px-11">
      {/* Page header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-poppins text-2xl font-bold text-gray-900 dark:text-white">
            Get support
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Find quick answers, troubleshoot common issues, or reach out to our
            team.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-myGreenMD/25 bg-myGreenMD/10 px-3 py-1.5 text-xs font-medium text-myGreenLG dark:text-myGreenSM">
          <Clock className="size-3.5 shrink-0" />
          <span>Typical reply within 1 business day</span>
        </div>
      </div>

      {/* Quick self-service links */}
      <section aria-label="Quick help shortcuts">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {QUICK_LINKS.map(({ title, description, to, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex items-start gap-3.5 rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-myGreenMD/40 hover:bg-gray-50/70 dark:border-sidebar-border dark:bg-sidebar dark:hover:border-myGreenMD/40 dark:hover:bg-sidebar-accent/40"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-myGreenMD/10 text-myGreenMD">
                <Icon className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {title}
                  </h2>
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-myGreenMD" />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Main two-column workspace */}
      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Support request form */}
        <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 sm:p-6 dark:border-sidebar-border dark:bg-sidebar">
          <div className="mb-5">
            <h2 className="font-poppins text-lg font-semibold text-gray-900 dark:text-white">
              Send a support request
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Tell us what you need help with and we&apos;ll get back to you as
              soon as possible.
            </p>
          </div>

          {submitted && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-myGreenMD/30 bg-myGreenMD/10 p-4 text-xs text-gray-900 dark:text-gray-100"
            >
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-myGreenMD" />
              <div className="min-w-0 space-y-1">
                <p className="font-semibold">
                  Thanks, {submitted.name}. Your support request has been sent.
                </p>
                <p className="text-muted-foreground">
                  We emailed our support team about{" "}
                  <span className="font-medium text-foreground">
                    {submitted.subject}
                  </span>{" "}
                  and will reply to{" "}
                  <span className="font-medium text-foreground">
                    {submitted.email}
                  </span>
                  .
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="support-name">Your name</Label>
                <Input
                  id="support-name"
                  name="name"
                  type="text"
                  placeholder="Alex Johnson"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  className="h-10"
                />
                <FieldError message={errors.name} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="support-email">Email address</Label>
                <Input
                  id="support-email"
                  name="email"
                  type="email"
                  placeholder="alex@example.com"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  className="h-10"
                />
                <FieldError message={errors.email} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="support-topic">Topic</Label>
                <SelectOptions
                  id="support-topic"
                  items={TOPIC_OPTIONS}
                  value={form.topic}
                  placeholder="Select a topic"
                  onChange={(val) => handleChange("topic", val)}
                  className="h-10 w-full"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="support-subject">Subject</Label>
                <Input
                  id="support-subject"
                  name="subject"
                  type="text"
                  placeholder="Brief summary of your issue"
                  value={form.subject}
                  onChange={(e) => handleChange("subject", e.target.value)}
                  aria-invalid={Boolean(errors.subject)}
                  className="h-10"
                />
                <FieldError message={errors.subject} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="support-message">Message</Label>
              <textarea
                id="support-message"
                name="message"
                rows={5}
                placeholder="Share steps to reproduce, what you expected, or how we can help..."
                value={form.message}
                onChange={(e) => handleChange("message", e.target.value)}
                aria-invalid={Boolean(errors.message)}
                className="w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
              />
              <FieldError message={errors.message} />
            </div>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                Signed in as{" "}
                <span className="font-medium text-foreground">
                  {user.email}
                </span>
              </p>
              <Button
                type="submit"
                size="lg"
                disabled={isPending}
                className="h-10 w-full cursor-pointer bg-myGreenMD font-semibold text-white hover:bg-myGreenLG sm:w-auto"
              >
                {isPending ? (
                  <>
                    Sending...
                    <Loader2 className="size-4 animate-spin" />
                  </>
                ) : (
                  <>
                    Send request
                    <Send className="size-4" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </section>

        {/* Right column: Direct channel + FAQ */}
        <div className="flex min-w-0 flex-col gap-6">
          {/* Direct support card */}
          <aside className="rounded-xl border border-myGreenMD/20 bg-[#163f29] p-5 text-white sm:p-6 dark:bg-[#10261b]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-white/10">
                <MessageSquare className="size-5 text-myGreenSM" />
              </div>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-green-100">
                {user.isVerified ? "Verified account" : "Unverified account"}
              </span>
            </div>

            <h2 className="mt-4 font-poppins text-lg font-bold sm:text-xl">
              Direct support
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-green-100/85 sm:text-sm">
              Prefer writing directly? Reach our support inbox anytime and
              include your account email for faster help.
            </p>

            <div className="mt-5 space-y-3 border-t border-white/15 pt-4 text-sm">
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="flex items-center gap-2.5 rounded-lg bg-white/10 px-3 py-2.5 transition-colors hover:bg-white/15"
              >
                <Mail className="size-4 shrink-0 text-myGreenSM" />
                <span className="truncate font-medium">{SUPPORT_EMAIL}</span>
              </a>
            </div>
          </aside>

          {/* FAQ Accordion */}
          <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 sm:p-6 dark:border-sidebar-border dark:bg-sidebar">
            <div className="flex items-center gap-2">
              <HelpCircle className="size-4 shrink-0 text-myGreenMD" />
              <h2 className="font-poppins text-base font-semibold text-gray-900 dark:text-white">
                Frequently asked questions
              </h2>
            </div>

            <div className="relative mt-3">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder="Search help topics..."
                aria-label="Search frequently asked questions"
                className="h-9 pl-8 text-xs"
              />
            </div>

            <div className="mt-4 divide-y divide-gray-200 dark:divide-sidebar-border">
              {filteredFaqs.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  No matching topics found. Try sending us a support request.
                </p>
              ) : (
                filteredFaqs.map((item) => {
                  const isOpen = openFaqId === item.id;
                  return (
                    <div key={item.id} className="py-3 first:pt-1 last:pb-1">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenFaqId((prev) =>
                            prev === item.id ? null : item.id,
                          )
                        }
                        className="flex w-full items-center justify-between gap-3 text-left text-sm font-medium text-gray-900 transition-colors hover:text-myGreenMD dark:text-gray-100 dark:hover:text-myGreenSM"
                      >
                        <span>{item.question}</span>
                        <ChevronDown
                          className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-myGreenMD" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                          {item.answer}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Support;
