import { useState } from "react";
import { toast } from "react-toastify";
import {
  CheckCircle2,
  Mail,
  MapPin,
  MessageSquare,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL_FORM = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1 text-xs text-destructive" role="alert">
      {message}
    </p>
  );
}

function Contact() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);

  const contactDetails = [
    {
      icon: Mail,
      label: "Email us",
      value: "ashaktirao@gmail.com",
      href: "mailto:ashaktirao@gmail.com",
    },
    {
      icon: MessageSquare,
      label: "Support",
      value: "We usually reply within 1 business day",
    },
    {
      icon: MapPin,
      label: "Based online",
      value: "Helping you manage money, wherever you are",
    },
  ];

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
    if (form.subject.trim().length < 2) {
      nextErrors.subject = "Please enter a subject";
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = "Message should be at least 10 characters";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    const clean = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    };

    setSubmitted(clean);
    setForm(INITIAL_FORM);
    setErrors({});
    toast.success("Message ready to send.");
  }

  const mailtoHref = submitted
    ? `mailto:ashaktirao@gmail.com?subject=${encodeURIComponent(
        submitted.subject,
      )}&body=${encodeURIComponent(
        `From: ${submitted.name} (${submitted.email})\n\n${submitted.message}`,
      )}`
    : "mailto:ashaktirao@gmail.com";

  return (
    <main className="w-full flex-1 bg-gray-50 dark:bg-black">
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:space-y-12 sm:px-6 sm:py-12 lg:px-8 xl:max-w-7xl">
        {/* Header */}
        <section className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-myGreenMD uppercase">
            Contact XseTrack
          </p>
          <h1 className="mt-2.5 font-poppins text-3xl leading-tight font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl dark:text-white">
            We&apos;re here to help
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Have a question, an idea, or feedback about your finance journey?
            Send us a message and our team will get back to you.
          </p>
        </section>

        {/* Two-column Content */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-8">
          <aside className="flex min-w-0 flex-col justify-between rounded-2xl border border-myGreenMD/20 bg-[#163f29] p-6 text-white sm:p-8 dark:bg-[#10261b]">
            <div>
              <div className="flex size-11 items-center justify-center rounded-xl bg-white/10">
                <MessageSquare className="size-5 text-myGreenSM" />
              </div>
              <h2 className="mt-5 font-poppins text-2xl font-bold sm:text-3xl">
                Let&apos;s talk
              </h2>
              <p className="mt-2.5 max-w-md text-sm leading-relaxed text-green-100/90 sm:text-base">
                Whether you&apos;re getting started or looking for a better way
                to track your expenses, we&apos;d love to hear from you.
              </p>
            </div>

            <div className="mt-8 space-y-5 border-t border-white/15 pt-6">
              {contactDetails.map(({ icon: Icon, label, value, href }) => {
                const detail = (
                  <>
                    <p className="text-sm font-semibold text-white">{label}</p>
                    <p className="mt-0.5 text-sm leading-5 break-words text-green-100/85">
                      {value}
                    </p>
                  </>
                );

                return (
                  <div key={label} className="flex min-w-0 gap-3">
                    <Icon className="mt-0.5 size-4 shrink-0 text-myGreenSM" />
                    <div className="min-w-0">
                      {href ? (
                        <a
                          href={href}
                          className="rounded-sm transition-colors hover:text-white/80 focus:ring-2 focus:ring-white/70 focus:outline-none"
                        >
                          {detail}
                        </a>
                      ) : (
                        detail
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 sm:p-8 dark:border-sidebar-border dark:bg-sidebar">
            <div className="mb-6">
              <h2 className="font-poppins text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">
                Send us a message
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Fill in the details below and we&apos;ll be in touch.
              </p>
            </div>

            {submitted && (
              <div
                role="status"
                className="mb-5 flex flex-col gap-2 rounded-lg border border-myGreenMD/30 bg-myGreenMD/10 p-3.5 text-xs text-gray-900 sm:flex-row sm:items-center sm:justify-between dark:text-gray-100"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-myGreenMD" />
                  <span>
                    Thanks, <strong>{submitted.name}</strong>. Your message is
                    ready to open in your email client.
                  </span>
                </div>
                <a
                  href={mailtoHref}
                  className="shrink-0 font-semibold text-myGreenMD hover:underline"
                >
                  Open email app
                </a>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="contact-name">Your name</Label>
                  <Input
                    id="contact-name"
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
                  <Label htmlFor="contact-email">Email address</Label>
                  <Input
                    id="contact-email"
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

              <div className="space-y-1.5">
                <Label htmlFor="contact-subject">Subject</Label>
                <Input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  placeholder="How can we help?"
                  value={form.subject}
                  onChange={(e) => handleChange("subject", e.target.value)}
                  aria-invalid={Boolean(errors.subject)}
                  className="h-10"
                />
                <FieldError message={errors.subject} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contact-message">Message</Label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  placeholder="Tell us a little more..."
                  value={form.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                  className="w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
                />
                <FieldError message={errors.message} />
              </div>

              <Button
                type="submit"
                size="lg"
                className="h-11 w-full cursor-pointer bg-myGreenMD font-semibold text-white hover:bg-myGreenLG"
              >
                Send message
                <Send className="size-4" />
              </Button>
            </form>
          </div>
        </section>

        <footer className="border-t border-border pt-6 text-center text-xs text-muted-foreground sm:pt-8 sm:text-sm">
          We&apos;re always happy to hear from you.
        </footer>
      </div>
    </main>
  );
}

export default Contact;
