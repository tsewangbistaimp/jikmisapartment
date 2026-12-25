import { ShieldCheck, Wallet } from "lucide-react";
import type { SavedBooking } from "@/lib/saved-bookings";
import { todayInNepal } from "@/lib/dates";
import { advanceFor, formatExact } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { useEsewaPayment } from "@/hooks/useEsewaPayment";

/** "Pay with eSewa" for a guest signed in with Google: pay exactly 50% or
 *  the full amount (the owner's rule). The amounts here are only shown; the
 *  real amount is always decided by the server (esewa_start_payment in the
 *  database), never by this page. Needs the booking's id, so requests saved
 *  before this was added don't show it. */
export function EsewaPayBox({ booking }: { booking: SavedBooking }) {
  const { startPayment, starting, error } = useEsewaPayment();
  if (!booking.id || todayInNepal() > booking.checkIn) return null;

  return (
    <section aria-label="Pay online with eSewa" className="soft-card rounded-3xl p-5 lg:p-6">
      <h3 className="type-card flex items-center gap-2 text-ink-900">
        <Wallet className="h-5 w-5 text-emerald-600" /> Pay online with eSewa
      </h3>
      <p className="type-body mt-1 text-slate-600">
        Pay now and your booking is confirmed automatically as soon as eSewa confirms the payment. No screenshot needed.
      </p>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          className="w-full sm:flex-1"
          onClick={() => startPayment(booking, "half")}
          loading={starting === "half"}
          disabled={starting !== null}
        >
          Pay 50% ({formatExact(advanceFor(booking.total))})
        </Button>
        <Button
          type="button"
          variant="navy"
          className="w-full sm:flex-1"
          onClick={() => startPayment(booking, "full")}
          loading={starting === "full"}
          disabled={starting !== null}
        >
          Pay full ({formatExact(booking.total)})
        </Button>
      </div>

      {error && (
        <p role="alert" className="type-small mt-3 text-rose-600">
          {error}
        </p>
      )}

      <p className="type-small mt-3 flex items-center gap-1.5 text-slate-500">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" /> You pay on eSewa's own secure page. We never see your eSewa password.
      </p>
    </section>
  );
}
