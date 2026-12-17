import { PROFILE } from "@/data/profile";

export type ContactSource = "instagram-collab" | "contact-cta";

export interface OpenContactDetail {
  source?: ContactSource;
  topic?: ContactTopic;
}

export const OPEN_CONTACT_EVENT = "portfolio:open-contact";

export const CONTACT_TOPICS = [
  "Brand Collaboration",
  "Content & Reels",
  "Digital Marketing",
  "Knowledge / Creator Feature",
  "General Inquiry",
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export interface CountryOption {
  code: string;
  country: string;
  label: string;
}

export const COUNTRY_CODES: readonly CountryOption[] = [
  { code: "+91", country: "IN", label: "India (+91)" },
  { code: "+1", country: "US", label: "USA / Canada (+1)" },
  { code: "+44", country: "GB", label: "UK (+44)" },
  { code: "+971", country: "AE", label: "UAE (+971)" },
  { code: "+65", country: "SG", label: "Singapore (+65)" },
  { code: "+61", country: "AU", label: "Australia (+61)" },
];

export const DEFAULT_COUNTRY_CODE = "+91";
export const PHONE_DIGITS_REQUIRED = 10;

export const CONTACT_ENDPOINT: string =
  import.meta.env.VITE_CONTACT_FORM_URL || `https://formsubmit.co/ajax/${PROFILE.email}`;

export const openContactModal = (detail: OpenContactDetail = {}) => {
  window.dispatchEvent(new CustomEvent<OpenContactDetail>(OPEN_CONTACT_EVENT, { detail }));
};

export interface ContactFormValues {
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  topic: ContactTopic;
  message: string;
}

export type ContactFormErrors = Partial<Record<"name" | "email" | "phone" | "message", string>>;

/** Keep digits only, capped at 10 digits */
export const sanitizePhoneDigits = (value: string): string => value.replace(/\D/g, "").slice(0, PHONE_DIGITS_REQUIRED);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validateContactField = (field: keyof ContactFormErrors, values: ContactFormValues): string | undefined => {
  const val = values[field].trim();
  switch (field) {
    case "name":
      if (!val || val.length < 2) return "Please enter your full name.";
      return undefined;
    case "email":
      if (!val || !EMAIL_RE.test(val)) return "Enter a valid email address (e.g. you@example.com).";
      return undefined;
    case "phone": {
      const digits = sanitizePhoneDigits(values.phone);
      if (digits.length !== PHONE_DIGITS_REQUIRED) {
        return `Please enter a valid ${PHONE_DIGITS_REQUIRED}-digit mobile number.`;
      }
      return undefined;
    }
    case "message":
      if (!val || val.length < 10) return "Please share a short message (at least 10 characters).";
      return undefined;
  }
};

export const validateContactForm = (values: ContactFormValues): ContactFormErrors => {
  const errors: ContactFormErrors = {};
  (["name", "email", "phone", "message"] as const).forEach((field) => {
    const err = validateContactField(field, values);
    if (err) errors[field] = err;
  });
  return errors;
};
