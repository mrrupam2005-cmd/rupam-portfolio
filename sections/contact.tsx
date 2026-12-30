"use client";

import React, { useState } from "react";
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ArrowUpRight,
} from "lucide-react";
import {
  AVAILABLE_SOCIAL_LINKS,
  CONTACT_INFO,
  CONTACT_SECTION_META,
} from "@/data/contact";
import { SocialIcon } from "@/components/brand-icons";
import { GlassLiftCard, useGlassLiftGroup } from "@/components/glass-lift-card";
import { cn } from "@/lib/utils";

interface FormState {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export function Contact() {
  const {
    activeLiftId: contactLiftId,
    toggleLift: toggleContactLift,
    groupRef: contactGroupRef,
  } = useGlassLiftGroup();

  const [formData, setFormData] = useState<FormState>({
    fullName: "",
    email: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [hasSubmittedAttempt, setHasSubmittedAttempt] = useState(false);
  const [isValidated, setIsValidated] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const hasVerifiedEmail =
    CONTACT_INFO.email.isVerified &&
    CONTACT_INFO.email.address.trim().length > 0;

  const handleCopyEmail = () => {
    if (!hasVerifiedEmail) return;
    navigator.clipboard.writeText(CONTACT_INFO.email.address);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const validateForm = (data: FormState): FormErrors => {
    const newErrors: FormErrors = {};

    if (!data.fullName.trim()) {
      newErrors.fullName = "Please enter your full name.";
    } else if (data.fullName.trim().length < 2) {
      newErrors.fullName = "Full name must be at least 2 characters.";
    }

    if (!data.email.trim()) {
      newErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!data.subject.trim()) {
      newErrors.subject = "Please enter a subject.";
    } else if (data.subject.trim().length < 3) {
      newErrors.subject = "Subject must be at least 3 characters.";
    }

    if (!data.message.trim()) {
      newErrors.message = "Please enter your message.";
    } else if (data.message.trim().length < 10) {
      newErrors.message = "Message must be at least 10 characters.";
    }

    return newErrors;
  };

  const handleFieldChange = (field: keyof FormState, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setHasSubmittedAttempt(true);

    const validationErrors = validateForm(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsValidated(true);

    void fetch("/api/agent-notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: "contact-form",
        visitorName: formData.fullName.trim(),
        visitorEmail: formData.email.trim(),
        activeSection: "contact",
        lens: "collaborator",
        transcriptSummary: `Subject: ${formData.subject.trim()}\n\n${formData.message.trim()}`,
        pageUrl: typeof window !== "undefined" ? window.location.href : "",
      }),
    }).catch(() => {});
  };

  const handleResetForm = () => {
    setFormData({
      fullName: "",
      email: "",
      subject: "",
      message: "",
    });
    setErrors({});
    setHasSubmittedAttempt(false);
    setIsValidated(false);
  };

  const buildMailtoHref = () => {
    const recipient = hasVerifiedEmail ? CONTACT_INFO.email.address : "";
    const subject = encodeURIComponent(formData.subject.trim());
    const body = encodeURIComponent(
      `Hello Rupam,\n\n${formData.message.trim()}\n\nBest regards,\n${formData.fullName.trim()}\n${formData.email.trim()}`
    );
    return `mailto:${recipient}?subject=${subject}&body=${body}`;
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <section
      id="contact"
      aria-label="Contact Section"
      className="py-10 sm:py-16 scroll-mt-20 overflow-x-clip touch-pan-y"
    >
      <div className="container-custom">
        <div
          ref={contactGroupRef}
          style={{ perspective: "1500px", transformStyle: "preserve-3d" }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch overflow-x-clip py-2"
        >
          {/* Left Panel: Contact Info */}
          <div className="lg:col-span-5" style={{ transformStyle: "preserve-3d" }}>
            <GlassLiftCard
              id="contact-info"
              isLifted={contactLiftId === "contact-info"}
              hasAnyLifted={contactLiftId !== null}
              onToggleLift={toggleContactLift}
              ariaLabel="Contact details"
              className="h-full p-6 sm:p-8 flex flex-col justify-between gap-8"
            >
              <div className="space-y-4">
                <div className="border-b border-white/10 pb-4">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
                    Contact
                  </span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  {CONTACT_SECTION_META.headingPrimary}{" "}
                  <span className="text-[#FF6A00]">
                    {CONTACT_SECTION_META.headingAccent}
                  </span>
                </h2>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  {CONTACT_SECTION_META.subtitle}
                </p>
              </div>

              <dl className="border-t border-white/10 divide-y divide-white/10">
                <div className="py-3.5 grid grid-cols-12 gap-3 items-baseline">
                  <dt className="col-span-4 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Name
                  </dt>
                  <dd className="col-span-8 text-sm font-semibold text-white">
                    {CONTACT_INFO.name}
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-12 gap-3 items-baseline">
                  <dt className="col-span-4 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Location
                  </dt>
                  <dd className="col-span-8 text-sm text-neutral-300">
                    {CONTACT_INFO.location}
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-12 gap-3 items-center">
                  <dt className="col-span-4 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Email
                  </dt>
                  <dd className="col-span-8 flex items-center justify-between gap-2 min-w-0">
                    {hasVerifiedEmail ? (
                      <>
                        <a
                          href={`mailto:${CONTACT_INFO.email.address}`}
                          className="text-sm text-white hover:text-[#FF6A00] transition-colors truncate"
                        >
                          {CONTACT_INFO.email.address}
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          aria-label="Copy email address"
                          className="p-1.5 rounded border border-white/15 bg-white/[0.04] text-neutral-300 hover:border-[#FF6A00] hover:text-[#FF6A00]"
                        >
                          {copiedEmail ? (
                            <Check className="h-3.5 w-3.5 text-[#FF6A00]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-neutral-500">
                        {CONTACT_INFO.email.placeholderText}
                      </span>
                    )}
                  </dd>
                </div>

                {AVAILABLE_SOCIAL_LINKS.length > 0 && (
                  <div className="py-3.5 grid grid-cols-12 gap-3 items-center">
                    <dt className="col-span-4 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                      Socials
                    </dt>
                    <dd className="col-span-8 flex flex-wrap gap-2">
                      {AVAILABLE_SOCIAL_LINKS.map((social) => (
                        <a
                          key={social.id}
                          href={social.href}
                          target={social.id === "email" ? undefined : "_blank"}
                          rel={
                            social.id === "email"
                              ? undefined
                              : "noopener noreferrer"
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-white/15 bg-white/[0.04] text-xs text-neutral-200 hover:border-[#FF6A00] hover:text-[#FF6A00] transition-colors"
                        >
                          <SocialIcon id={social.id} className="h-3.5 w-3.5" />
                          <span>{social.name}</span>
                          <ArrowUpRight className="h-3 w-3 opacity-60" />
                        </a>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </GlassLiftCard>
          </div>

          {/* Right Panel: Contact Form (single clean set of fields) */}
          <div className="lg:col-span-7" style={{ transformStyle: "preserve-3d" }}>
            <GlassLiftCard
              id="contact-form"
              isLifted={contactLiftId === "contact-form"}
              hasAnyLifted={contactLiftId !== null}
              onToggleLift={toggleContactLift}
              ariaLabel="Send a direct message"
              className="h-full p-6 sm:p-8 flex flex-col justify-between gap-5"
            >
              <div className="border-b border-white/10 pb-4">
                <h3 className="text-base font-bold text-white">
                  Send a Direct Message
                </h3>
              </div>

              {hasSubmittedAttempt && errorCount > 0 && !isValidated && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-300 flex items-center gap-2"
                >
                  <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
                  <span>
                    Please fix the {errorCount} highlighted{" "}
                    {errorCount === 1 ? "field" : "fields"} below.
                  </span>
                </div>
              )}

              {isValidated ? (
                <div
                  className="p-5 rounded-lg border border-[#FF6A00]/40 bg-[#FF6A00]/10 space-y-4 my-auto"
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#FF6A00] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white">
                        Message Ready to Send
                      </h4>
                      <p className="text-xs text-neutral-300 leading-relaxed">
                        Thank you, <strong>{formData.fullName}</strong>. Open
                        your mail client below to dispatch your message.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={buildMailtoHref()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FF6A00] text-[#09090B] font-semibold text-xs hover:bg-[#F97316]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Open in Mail App</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="px-4 py-2.5 rounded-lg bg-[#09090B] border border-white/15 text-xs text-neutral-300 hover:text-white"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="flex flex-col gap-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="contact-fullName"
                        className="block text-[11px] font-medium uppercase tracking-wider text-neutral-400"
                      >
                        Full Name <span className="text-[#FF6A00]">*</span>
                      </label>
                      <input
                        id="contact-fullName"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        placeholder="Your full name"
                        value={formData.fullName}
                        aria-invalid={Boolean(errors.fullName)}
                        onChange={(e) =>
                          handleFieldChange("fullName", e.target.value)
                        }
                        className={cn(
                          "w-full px-3.5 py-2.5 rounded-lg bg-[#09090B] border text-base text-white placeholder:text-neutral-600 focus:outline-none transition-colors",
                          errors.fullName
                            ? "border-red-500"
                            : "border-white/15 focus:border-[#FF6A00]"
                        )}
                      />
                      {errors.fullName && (
                        <p className="text-[11px] text-red-400">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="contact-email"
                        className="block text-[11px] font-medium uppercase tracking-wider text-neutral-400"
                      >
                        Email Address <span className="text-[#FF6A00]">*</span>
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={formData.email}
                        aria-invalid={Boolean(errors.email)}
                        onChange={(e) =>
                          handleFieldChange("email", e.target.value)
                        }
                        className={cn(
                          "w-full px-3.5 py-2.5 rounded-lg bg-[#09090B] border text-base text-white placeholder:text-neutral-600 focus:outline-none transition-colors",
                          errors.email
                            ? "border-red-500"
                            : "border-white/15 focus:border-[#FF6A00]"
                        )}
                      />
                      {errors.email && (
                        <p className="text-[11px] text-red-400">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-subject"
                      className="block text-[11px] font-medium uppercase tracking-wider text-neutral-400"
                    >
                      Subject <span className="text-[#FF6A00]">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      placeholder="Collaboration or role inquiry"
                      value={formData.subject}
                      aria-invalid={Boolean(errors.subject)}
                      onChange={(e) =>
                        handleFieldChange("subject", e.target.value)
                      }
                      className={cn(
                        "w-full px-3.5 py-2.5 rounded-lg bg-[#09090B] border text-base text-white placeholder:text-neutral-600 focus:outline-none transition-colors",
                        errors.subject
                          ? "border-red-500"
                          : "border-white/15 focus:border-[#FF6A00]"
                      )}
                    />
                    {errors.subject && (
                      <p className="text-[11px] text-red-400">
                        {errors.subject}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-message"
                      className="block text-[11px] font-medium uppercase tracking-wider text-neutral-400"
                    >
                      Message <span className="text-[#FF6A00]">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={3}
                      placeholder="Tell me about your idea, role, or inquiry..."
                      value={formData.message}
                      aria-invalid={Boolean(errors.message)}
                      onChange={(e) =>
                        handleFieldChange("message", e.target.value)
                      }
                      className={cn(
                        "w-full px-3.5 py-2.5 rounded-lg bg-[#09090B] border text-base text-white placeholder:text-neutral-600 focus:outline-none transition-colors resize-none",
                        errors.message
                          ? "border-red-500"
                          : "border-white/15 focus:border-[#FF6A00]"
                      )}
                    />
                    {errors.message && (
                      <p className="text-[11px] text-red-400">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#FF6A00] text-[#09090B] font-semibold text-xs uppercase tracking-wider hover:bg-[#F97316] transition-colors"
                  >
                    <span>Send Message</span>
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </GlassLiftCard>
          </div>
        </div>
      </div>
    </section>
  );
}
