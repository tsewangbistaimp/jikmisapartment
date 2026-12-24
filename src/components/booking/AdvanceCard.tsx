import { toast } from "sonner";
import { Copy, Download, MessageCircle } from "lucide-react";
import { SITE } from "@/data/content";
import type { SavedBooking } from "@/lib/saved-bookings";
import { todayInNepal } from "@/lib/dates";
import { advanceFor, formatExact } from "@/lib/money";
import { receiptMessage, whatsappLink } from "@/lib/whatsapp";
import { Button, ButtonLink } from "@/components/ui/button";

async function copyEsewaId() {
  try {
    await navigator.clipboard.writeText(SITE.esewaId);
    toast.success("eSewa ID copied");
  } catch {
    toast.error(`Could not copy. The eSewa ID is ${SITE.esewaId}`);
  }
}

/** How to pay the 50% advance. Hidden once the check-in day has passed. */
export function AdvanceCard({ booking }: { booking: SavedBooking }) {
  if (todayInNepal() > booking.checkIn) return null;
  const advance = formatExact(advanceFor(booking.total));

  return (
    <section aria-label="Pay the advance" className="rounded-3xl border border-amber-100 bg-amber-50/60 p-5 sm:p-6">
      <h3 className="font-display text-xl font-semibold text-ink-900">Pay the advance</h3>
      <p className="mt-1 text-sm text-slate-600">Pay in your eSewa app, then send us the payment screenshot. If you have already paid, do not pay again.</p>

      <div className="mt-4 rounded-2xl border border-amber-200 bg-surface p-5 text-center">
        <p className="text-sm text-slate-600">50% advance to pay</p>
        <p className="font-display text-2xl font-semibold text-ink-900">{advance}</p>
        <p className="mt-0.5 text-xs text-slate-500">of {formatExact(booking.total)} in total</p>
        <img
          src="/images/esewa-qr.png"
          alt={`eSewa QR code for the Jikmis Apartment advance. eSewa ID ${SITE.esewaId}`}
          className="mx-auto mt-4 w-52 rounded-lg border border-slate-100"
        />
        <p className="mt-3 text-sm text-slate-600">
          eSewa ID: <span className="font-mono font-semibold text-ink-900">{SITE.esewaId}</span>
        </p>
        <div className="mt-3 flex flex-col justify-center gap-2 sm:flex-row">
          <ButtonLink href="/images/esewa-qr.png" download="jikmis-esewa-qr.png" variant="outline" size="sm">
            <Download className="h-4 w-4" /> Save QR code
          </ButtonLink>
          <Button type="button" variant="outline" size="sm" onClick={copyEsewaId}>
            <Copy className="h-4 w-4" /> Copy eSewa ID
          </Button>
        </div>
      </div>

      <ButtonLink href={whatsappLink(receiptMessage(booking.number, advance))} target="_blank" rel="noreferrer" className="mt-4 w-full">
        <MessageCircle className="h-4 w-4" /> Send payment receipt
      </ButtonLink>
      <p className="mt-3 text-xs leading-relaxed text-slate-600">
        The room is not kept for you until we have checked your advance. If we do not get it, your request can expire.
      </p>
    </section>
  );
}
