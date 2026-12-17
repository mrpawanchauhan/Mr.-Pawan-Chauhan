import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Instagram, Loader2, Mail, Phone, Send, Sparkles, X } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { useSmoothScroll } from "@/context/smoothScroll";
import {
  CONTACT_ENDPOINT,
  CONTACT_TOPICS,
  COUNTRY_CODES,
  DEFAULT_COUNTRY_CODE,
  PHONE_DIGITS_REQUIRED,
  sanitizePhoneDigits,
  validateContactField,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
  type ContactSource,
  type ContactTopic,
} from "@/lib/contact";

interface ContactDialogProps {
  open: boolean;
  source: ContactSource;
  initialTopic: ContactTopic;
  onClose: () => void;
}

const createInitialValues = (topic: ContactTopic): ContactFormValues => ({
  name: "",
  email: "",
  countryCode: DEFAULT_COUNTRY_CODE,
  phone: "",
  topic,
  message: "",
});

/**
 * In-page modal popup form triggered by "Collab / DM" or "Contact me".
 * Uses native <dialog> (top layer, focus containment, Esc dismissal, focus return)
 * and submits via fetch() directly to rockpawanchauhan@gmail.com without leaving the page.
 */
const ContactDialog = ({ open, source, initialTopic, onClose }: ContactDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const { lenis } = useSmoothScroll();

  const [values, setValues] = useState<ContactFormValues>(() => createInitialValues(initialTopic));
  const [touched, setTouched] = useState<Partial<Record<keyof ContactFormErrors, boolean>>>({});
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Sync dialog open/close with native showModal()/close() and pause Lenis while open
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setValues((prev) => ({
        ...createInitialValues(initialTopic),
        // Preserve already-typed content if reopened without resetting after success
        ...(submitted ? {} : { name: prev.name, email: prev.email, phone: prev.phone, message: prev.message }),
        topic: initialTopic,
        countryCode: DEFAULT_COUNTRY_CODE,
      }));
      setTouched({});
      setErrors({});
      setSubmitError(null);
      if (submitted) setSubmitted(false);

      if (!dialog.open && typeof dialog.showModal === "function") {
        dialog.showModal();
      }
      lenis?.stop();
    } else {
      if (dialog.open && typeof dialog.close === "function") {
        dialog.close();
      }
      lenis?.start();
    }

    return () => {
      lenis?.start();
    };
    // Only run on open/initialTopic changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialTopic, lenis]);

  // Light dismiss fallback for browsers lacking <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) onClose();
    };

    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, [onClose]);

  const handleClose = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open && typeof dialog.close === "function") {
      dialog.close();
    }
    onClose();
  }, [onClose]);

  const handleFieldChange = (field: keyof ContactFormValues, rawValue: string) => {
    const nextValue = field === "phone" ? sanitizePhoneDigits(rawValue) : rawValue;
    const nextValues = { ...values, [field]: nextValue };
    setValues(nextValues);

    if (field === "name" || field === "email" || field === "phone" || field === "message") {
      if (touched[field] || errors[field]) {
        const nextErr = validateContactField(field, nextValues);
        setErrors((prev) => ({ ...prev, [field]: nextErr }));
      }
    }
    if (submitError) setSubmitError(null);
  };

  const handleFieldBlur = (field: keyof ContactFormErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateContactField(field, values);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const focusFirstInvalid = (nextErrors: ContactFormErrors) => {
    if (nextErrors.name) nameRef.current?.focus();
    else if (nextErrors.email) emailRef.current?.focus();
    else if (nextErrors.phone) phoneRef.current?.focus();
    else if (nextErrors.message) messageRef.current?.focus();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validateContactForm(values);
    setTouched({ name: true, email: true, phone: true, message: true });
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstInvalid(nextErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    const fullPhone = `${values.countryCode} ${values.phone}`;
    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: fullPhone,
          topic: values.topic,
          source: source === "instagram-collab" ? "Instagram Collab / DM" : "Portfolio Contact Me",
          message: values.message.trim(),
          _replyto: values.email.trim(),
          _subject: `[Portfolio ${values.topic}] New inquiry from ${values.name.trim()}`,
          _template: "table",
        }),
      });

      if (!response.ok) {
        throw new Error(`Submission failed with status ${response.status}`);
      }

      const data = (await response.json().catch(() => null)) as { success?: string | boolean; message?: string } | null;
      const delivered = Boolean(data && (data.success === "true" || data.success === true));
      if (!delivered) {
        const serverMsg = data?.message?.trim();
        throw new Error(serverMsg || "Could not send message right now.");
      }

      setSubmitted(true);
      setValues(createInitialValues(initialTopic));
      setTouched({});
      setErrors({});
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (/activation/i.test(msg)) {
        setSubmitError(
          "One-time email activation is pending in the owner's inbox (check Inbox or Spam for the FormSubmit 'Activate Form' email).",
        );
      } else {
        setSubmitError("Could not send automatically right now. Please check your connection and try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const digitsCount = values.phone.length;
  const phoneReady = digitsCount === PHONE_DIGITS_REQUIRED;
  const isCollab = source === "instagram-collab";

  const fieldClass = (hasError?: string) =>
    `w-full rounded-xl border bg-night/90 px-4 py-3 text-[16px] font-body text-snow placeholder:text-snow/35 transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 ${
      hasError
        ? "border-red-400 focus-visible:ring-red-400/50"
        : "border-snow/15 hover:border-snow/30 focus-visible:border-emerald-400 focus-visible:ring-emerald-400/35"
    }`;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClose={onClose}
      aria-labelledby="contact-dialog-title"
      className="contact-modal m-auto w-[min(560px,calc(100vw-24px))] max-h-[90dvh] rounded-2xl border border-snow/15 bg-tile text-snow p-0 shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-y-auto"
      data-lenis-prevent
    >
      {/* Top gradient bar */}
      <span
        aria-hidden="true"
        className={`block h-1 w-full rounded-t-2xl bg-gradient-to-r ${
          isCollab ? "from-[#f58529] via-[#dd2a7b] to-emerald-400" : "from-emerald-400 via-emerald-300 to-[#dd2a7b]"
        }`}
      />

      <div className="p-5 sm:p-7">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-emerald-300">
              {isCollab ? (
                <>
                  <Instagram className="w-3.5 h-3.5 text-[#ff8ac2]" aria-hidden="true" /> Collab / DM Inquiry
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Direct Message
                </>
              )}
            </p>
            <h1 id="contact-dialog-title" className="mt-2 t-heading text-3xl sm:text-4xl text-snow leading-tight">
              {isCollab ? "Let’s collaborate." : "Send a message."}
            </h1>
            <p className="mt-1.5 text-sm text-snow/65">
              Share your details below and we&apos;ll get back to you shortly.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close popup form"
            className="shrink-0 grid place-items-center w-10 h-10 rounded-full border border-snow/15 text-snow/75 hover:border-snow/50 hover:text-snow transition-colors duration-fast focus-visible:outline-2 focus-visible:outline-emerald-400"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-8 rounded-2xl border border-emerald-400/30 bg-night p-6 sm:p-8 text-center"
          >
            <div className="mx-auto grid place-items-center w-14 h-14 rounded-full bg-emerald-400/15 border border-emerald-400/40 text-emerald-300">
              <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
            </div>
            <h2 className="mt-4 t-heading text-2xl sm:text-3xl text-snow">Thank you! Message sent.</h2>
            <p className="mt-2 text-sm text-snow/75 max-w-md mx-auto">
              We&apos;ve received your details. Pawan usually replies within a day.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="rounded-pill border border-snow/25 px-5 h-11 text-xs font-medium uppercase tracking-[0.06em] text-snow hover:border-snow/60 transition-colors"
              >
                Send another
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-pill bg-snow text-night px-6 h-11 text-xs font-semibold uppercase tracking-[0.06em] hover:bg-stone transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate aria-labelledby="contact-dialog-title" className="mt-6 space-y-4">
            {/* Topic selector */}
            <fieldset>
              <legend className="font-mono text-[11px] uppercase tracking-[0.16em] text-snow/70 mb-2">
                What is this about?
              </legend>
              <div className="flex flex-wrap gap-2">
                {CONTACT_TOPICS.map((topic) => {
                  const active = values.topic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setValues((prev) => ({ ...prev, topic }))}
                      aria-pressed={active}
                      className={`rounded-pill px-3.5 py-1.5 text-xs font-medium transition-colors duration-fast ${
                        active
                          ? "bg-emerald-400 text-night font-semibold"
                          : "border border-snow/15 bg-night/70 text-snow/75 hover:border-snow/40 hover:text-snow"
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Full Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono text-[11px] uppercase tracking-[0.16em] text-snow/80 mb-1.5"
                >
                  Full name{" "}
                  <span className="text-emerald-400" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  ref={nameRef}
                  id="contact-name"
                  name="name"
                  type="text"
                  autoFocus
                  required
                  autoComplete="name"
                  placeholder="Your name"
                  value={values.name}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  onBlur={() => handleFieldBlur("name")}
                  aria-invalid={errors.name ? "true" : "false"}
                  aria-describedby={errors.name ? "contact-name-error" : undefined}
                  className={fieldClass(errors.name)}
                />
                {errors.name && (
                  <p id="contact-name-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-[11px] uppercase tracking-[0.16em] text-snow/80 mb-1.5"
                >
                  Email address{" "}
                  <span className="text-emerald-400" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  ref={emailRef}
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={(e) => handleFieldChange("email", e.target.value)}
                  onBlur={() => handleFieldBlur("email")}
                  aria-invalid={errors.email ? "true" : "false"}
                  aria-describedby={errors.email ? "contact-email-error" : undefined}
                  className={fieldClass(errors.email)}
                />
                {errors.email && (
                  <p id="contact-email-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            {/* Mobile number with default India (+91) & strict 10-digit condition */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="contact-phone"
                  className="font-mono text-[11px] uppercase tracking-[0.16em] text-snow/80"
                >
                  Mobile number{" "}
                  <span className="text-emerald-400" aria-hidden="true">
                    *
                  </span>
                </label>
                <span
                  id="contact-phone-hint"
                  className={`font-mono text-[11px] ${phoneReady ? "text-emerald-300" : "text-snow/55"}`}
                >
                  {phoneReady ? "10/10 digits ✓" : `${digitsCount}/${PHONE_DIGITS_REQUIRED} digits`}
                </span>
              </div>
              <div className="flex gap-2">
                <label htmlFor="contact-country-code" className="sr-only">
                  Country code
                </label>
                <select
                  id="contact-country-code"
                  name="countryCode"
                  value={values.countryCode}
                  onChange={(e) => handleFieldChange("countryCode", e.target.value)}
                  className="shrink-0 rounded-xl border border-snow/15 bg-night/90 px-3 py-3 text-[15px] font-mono text-snow hover:border-snow/30 focus-visible:outline-none focus-visible:border-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-400/35"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.country} {c.code}
                    </option>
                  ))}
                </select>
                <div className="relative flex-1 min-w-0">
                  <Phone
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-snow/40"
                    aria-hidden="true"
                  />
                  <input
                    ref={phoneRef}
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    pattern="\d{10}"
                    maxLength={PHONE_DIGITS_REQUIRED}
                    required
                    placeholder="10-digit mobile number"
                    value={values.phone}
                    onChange={(e) => handleFieldChange("phone", e.target.value)}
                    onBlur={() => handleFieldBlur("phone")}
                    aria-invalid={errors.phone ? "true" : "false"}
                    aria-describedby={errors.phone ? "contact-phone-hint contact-phone-error" : "contact-phone-hint"}
                    className={`${fieldClass(errors.phone)} pl-10 font-mono tracking-[0.04em]`}
                  />
                </div>
              </div>
              {errors.phone && (
                <p id="contact-phone-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Message */}
            <div>
              <label
                htmlFor="contact-message"
                className="block font-mono text-[11px] uppercase tracking-[0.16em] text-snow/80 mb-1.5"
              >
                Message / Details{" "}
                <span className="text-emerald-400" aria-hidden="true">
                  *
                </span>
              </label>
              <textarea
                ref={messageRef}
                id="contact-message"
                name="message"
                rows={3}
                required
                placeholder="Tell Pawan about your brand collaboration, content idea, marketing campaign, or inquiry..."
                value={values.message}
                onChange={(e) => handleFieldChange("message", e.target.value)}
                onBlur={() => handleFieldBlur("message")}
                aria-invalid={errors.message ? "true" : "false"}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
                className={fieldClass(errors.message)}
              />
              {errors.message && (
                <p id="contact-message-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {errors.message}
                </p>
              )}
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-red-400/40 bg-red-500/10 p-3.5 text-xs text-red-200 flex flex-wrap items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" aria-hidden="true" />
                  {submitError}
                </span>
                <a
                  href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(`[${values.topic}] Inquiry from ${values.name}`)}&body=${encodeURIComponent(`Phone: ${values.countryCode} ${values.phone}\nEmail: ${values.email}\n\n${values.message}`)}`}
                  className="inline-flex items-center gap-1 underline text-snow hover:text-emerald-300"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" /> Open email app
                </a>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-snow/55">10-digit mobile number &amp; valid email required.</p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-pill bg-snow text-night px-7 h-12 text-xs font-semibold uppercase tracking-[0.06em] hover:bg-emerald-400 transition-colors duration-fast disabled:opacity-60 disabled:pointer-events-none"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" aria-hidden="true" />
                    Submit Details
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
};

export default ContactDialog;
