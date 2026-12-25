import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Clock3, AlertTriangle, XCircle, Loader2, MessageCircle } from "lucide-react";
import { fadeUp } from "@/lib/motion";
import { SITE } from "@/data/content";
import { Container, Section } from "@/components/ui/layout-primitives";
import { Button } from "@/components/ui/button";
import type { EsewaCheckResult } from "@/hooks/useEsewaPayment";

/** What the guest should see for each server result. */
type Kind = "checking" | "confirmed" | "received_staff" | "processing" | "not_paid" | "problem";

function resultKind(result: EsewaCheckResult | null, error: string | null): Kind {
  if (error) return "problem";
  if (!result) return "checking";
  switch (result.outcome) {
    case "confirmed":
    case "already_complete":
    case "paid_already_confirmed":
      return "confirmed";
    case "paid_room_unavailable":
    case "paid_needs_staff":
    case "paid_booking_missing":
      return "received_staff";
    case "pending":
    case "ambiguous":
    case "check_later":
      return "processing";
    case "canceled":
    case "not_found":
    case "failed":
    case "full_refund":
    case "partial_refund":
      return "not_paid";
    default:
      return "problem";
  }
}

const CONTENT: Record<Kind, { icon: typeof CheckCircle2; tone: string; title: string; text: string }> = {
  checking: {
    icon: Loader2,
    tone: "bg-slate-50 text-slate-500",
    title: "Checking your payment…",
    text: "We're confirming your payment with eSewa. Please don't close this page.",
  },
  confirmed: {
    icon: CheckCircle2,
    tone: "bg-emerald-50 text-emerald-600",
    title: "Payment received. Your booking is confirmed!",
    text: "Thank you! eSewa confirmed your payment and your room is now reserved. A confirmation email is on its way.",
  },
  received_staff: {
    icon: AlertTriangle,
    tone: "bg-amber-50 text-amber-600",
    title: "Payment received",
    text: "eSewa confirmed your payment, but your booking needs a quick check by our team. We'll contact you shortly. Your money is safe.",
  },
  processing: {
    icon: Clock3,
    tone: "bg-amber-50 text-amber-600",
    title: "Your payment is still processing",
    text: "eSewa hasn't confirmed this payment yet. Please check again in a minute. Don't pay a second time.",
  },
  not_paid: {
    icon: XCircle,
    tone: "bg-rose-50 text-rose-600",
    title: "Payment not completed",
    text: "The eSewa payment was cancelled or didn't go through, so nothing was charged. You can try again.",
  },
  problem: {
    icon: AlertTriangle,
    tone: "bg-rose-50 text-rose-600",
    title: "We couldn't confirm your payment",
    text: "Something went wrong while checking. If money left your eSewa account, please contact us with your booking number.",
  },
};

export function EsewaResultView({
  result,
  error,
  onCheckAgain,
  checking,
  onTryAgain,
}: {
  result: EsewaCheckResult | null;
  error: string | null;
  onCheckAgain?: () => void;
  checking?: boolean;
  onTryAgain?: () => void;
}) {
  const kind = resultKind(result, error);
  const { icon: Icon, tone, title, text } = CONTENT[kind];

  return (
    <Section className="py-24">
      <Container className="max-w-xl">
        <motion.div variants={fadeUp} initial="initial" animate="animate" className="text-center">
          <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${tone}`}>
            <Icon className={`h-9 w-9 ${kind === "checking" ? "animate-spin" : ""}`} />
          </div>
          <h1 className="mt-6 font-display text-3xl font-semibold text-navy-900">{title}</h1>
          <p className="mt-3 text-slate-500">{text}</p>
          {error && kind === "problem" && <p className="mt-2 text-sm text-rose-600">{error}</p>}

          {result?.booking_number && (
            <p className="mt-6 text-sm text-slate-500">
              Booking Number{" "}
              <span className="font-mono text-base font-semibold text-navy-900">{result.booking_number}</span>
            </p>
          )}

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            {(kind === "processing" || kind === "problem") && onCheckAgain && (
              <Button onClick={onCheckAgain} loading={checking} className="w-full sm:w-auto">
                Check again
              </Button>
            )}
            {kind === "not_paid" && onTryAgain && (
              <Button onClick={onTryAgain} className="w-full sm:w-auto">
                Try paying again
              </Button>
            )}
            {kind !== "checking" && (
              <a href={SITE.social.whatsapp} target="_blank" rel="noreferrer">
                <Button variant="outline" className="w-full sm:w-auto">
                  <MessageCircle className="h-4 w-4" /> Contact us
                </Button>
              </a>
            )}
            {kind !== "checking" && (
              <Link to="/">
                <Button variant="outline" className="w-full sm:w-auto">
                  Back to Home
                </Button>
              </Link>
            )}
          </div>
        </motion.div>
      </Container>
    </Section>
  );
}
