import { SITE } from "@/data/content";
import { Container, Section } from "@/components/ui/layout-primitives";
import { ChangeCancelRules } from "@/components/booking/ChangeCancel";
import { useSEO } from "@/hooks/useSEO";

// The real date of the last change to this text. Update it with every change.
const LAST_UPDATED = "25 December 2026";

export default function Terms() {
  useSEO("Terms & Conditions");
  return (
    <div>
      <div className="page-hero">
        <Container className="max-w-[764px]">
          <h1 className="type-h1 text-ink-900">Terms & Conditions</h1>
        </Container>
      </div>
      <Section>
        <Container className="legal-cards max-w-[764px] space-y-3 lg:space-y-5 [&_h2]:type-card [&_h2]:text-ink-900 [&_div>p]:type-body [&_div>p]:mt-3 [&_div>p]:text-slate-600">
          {/* TODO: replace this placeholder with terms reviewed by a lawyer
              for your jurisdiction — it is not legal advice. */}
          <p className="type-small text-slate-500">Last updated: {LAST_UPDATED}</p>

          <div>
            <h2>Booking & Payment</h2>
            <p>
              A booking made on this website is a request. We confirm it after your advance payment. A 50% advance payment is
              required to confirm your booking, with the remaining 50% due within 2 days of check-in. Until we confirm it, the
              room is not reserved for you.
            </p>
            <p>
              Accepted payment methods are cash, bank transfer, eSewa, and Khalti. This website shows our eSewa QR code, but it
              does not take payments. You pay in your own app and send us the receipt on WhatsApp.
            </p>
          </div>

          <div>
            <h2>Change or cancel</h2>
            <ChangeCancelRules className="type-body mt-3 list-disc space-y-2 pl-5 text-slate-600" />
            <p>
              WhatsApp:{" "}
              <a href={SITE.social.whatsapp} target="_blank" rel="noreferrer" className="font-semibold text-accent-600 underline underline-offset-2">
                {SITE.phone}
              </a>
              . Email: {SITE.email}.
            </p>
          </div>

          <div>
            <h2>Check-in & Check-out</h2>
            <p>
              Check-in is from 2:00 PM onwards, and check-out is before 12:00 PM (noon). Early check-in or late check-out may
              be arranged in advance, subject to availability. All guests must present a valid government ID, citizenship
              card, or passport at check-in, as required by Nepal regulations.
            </p>
          </div>

          <div>
            <h2>Guest Conduct</h2>
            <p>
              Quiet hours are observed from 10:00 PM to 7:00 AM. Smoking is not permitted inside the apartment, and pets are
              not allowed. Guests are expected to treat the apartment and building with care and respect other residents; any
              damages beyond normal wear and tear may be charged to the guest.
            </p>
          </div>

          <div>
            <h2>Contact</h2>
            <p>Questions about these terms can be directed to {SITE.email} or {SITE.phone}.</p>
          </div>
        </Container>
      </Section>
    </div>
  );
}
