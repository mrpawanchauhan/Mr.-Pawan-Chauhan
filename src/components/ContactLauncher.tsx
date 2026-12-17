import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { OPEN_CONTACT_EVENT, type ContactSource, type ContactTopic, type OpenContactDetail } from "@/lib/contact";

const loadContactDialog = () => import("@/components/ui/ContactDialog");
const ContactDialog = lazy(loadContactDialog);

/**
 * Listens for openContactModal() events from "Collab / DM" or "Contact me" buttons anywhere on
 * the page and lazily mounts the in-page ContactDialog popup.
 */
const ContactLauncher = () => {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [source, setSource] = useState<ContactSource>("contact-cta");
  const [topic, setTopic] = useState<ContactTopic>("General Inquiry");

  const show = useCallback((detail?: OpenContactDetail) => {
    setSource(detail?.source ?? "contact-cta");
    setTopic(detail?.topic ?? (detail?.source === "instagram-collab" ? "Brand Collaboration" : "General Inquiry"));
    setLoaded(true);
    setOpen(true);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onOpen = (e: Event) => show((e as CustomEvent<OpenContactDetail | undefined>).detail);
    window.addEventListener(OPEN_CONTACT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CONTACT_EVENT, onOpen);
  }, [show]);

  if (!loaded) return null;

  return (
    <Suspense fallback={null}>
      <ContactDialog open={open} source={source} initialTopic={topic} onClose={close} />
    </Suspense>
  );
};

export default ContactLauncher;
