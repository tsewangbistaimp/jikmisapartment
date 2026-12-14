import { motion } from "framer-motion";
import { ShieldCheck, Wallet } from "lucide-react";
import { fadeUp } from "@/lib/motion";
import type { PublicBookingResult } from "@/lib/database.types";
import { Button } from "@/components/ui/button";
import { useEsewaPayment } from "@/hooks/useEsewaPayment";

/** Shown only for display. The real amount is always decided by the server
 *  (esewa_start_payment in the database), never by this page. */
function formatNpr(amount: number) {
  return new Intl.NumberFormat("en-NP", {
    style: "currency",
    currency: "NPR",
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

/** "Pay with eSewa" for a guest signed in with Google: pay exactly 50% or
 *  the full amount (the owner's rule). */
export function EsewaPayBox({ booking }: { booking: PublicBookingResult }) {
  const { startPayment, starting, error } = useEsewaPayment();
  const half = Math.round(booking.total_amount * 50) / 100;

  return (
    <motion.div
      variants={fadeUp}
      initial="initial"
      animate="animate"
      transition={{ delay: 0.12 }}
      className="mt-8 rounded-3xl border border-emerald-100 bg-emerald-50/60 p-6"
    >
      <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-navy-900">
        <Wallet className="h-5 w-5 text-emerald-600" /> Pay online with eSewa
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Pay now and your booking is confirmed automatically as soon as eSewa confirms the payment. No screenshot needed.
      </p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Button
          className="w-full sm:flex-1"
          onClick={() => startPayment(booking, "half")}
          loading={starting === "half"}
          disabled={starting !== null}
        >
          Pay 50% ({formatNpr(half)})
        </Button>
        <Button
          variant="navy"
          className="w-full sm:flex-1"
          onClick={() => startPayment(booking, "full")}
          loading={starting === "full"}
          disabled={starting !== null}
        >
          Pay full ({formatNpr(booking.total_amount)})
        </Button>
      </div>

      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}

      <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> You'll pay on eSewa's own secure page. We never see
        your eSewa password.
      </p>
    </motion.div>
  );
}
