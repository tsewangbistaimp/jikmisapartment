import { MessageCircle } from "lucide-react";
import type { SavedBooking } from "@/lib/saved-bookings";
import { formatDate } from "@/lib/dates";
import { formatExact } from "@/lib/money";
import { askStatusMessage, whatsappLink } from "@/lib/whatsapp";
import { ButtonLink } from "@/components/ui/button";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-right text-sm font-medium text-ink-800">{children}</dd>
    </div>
  );
}

/** What was sent from this browser. The status is the one at that moment:
 *  guests cannot read the real status, so they can ask for it. */
export function SavedBookingDetails({ booking }: { booking: SavedBooking }) {
  return (
    <div>
      <dl className="divide-y divide-slate-100">
        <Row label="Booking number">
          <span className="font-mono text-base font-semibold text-ink-900">{booking.number}</span>
        </Row>
        <Row label="Status">
          <span className="inline-block rounded-2xl bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">Pending confirmation, when you booked</span>
        </Row>
        <Row label="Room">
          Room {booking.roomNumber} · {booking.roomType}
        </Row>
        <Row label="Check-in">{formatDate(booking.checkIn)}</Row>
        <Row label="Check-out">{formatDate(booking.checkOut)}</Row>
        <Row label="Nights">{booking.nights}</Row>
        <Row label="Price type">{booking.pricingMethod === "monthly" ? "Long-stay price" : "Daily price"}</Row>
        <Row label="Sent on">{formatDate(booking.sentOn)}</Row>
        <div className="flex items-center justify-between gap-4 pt-3">
          <dt className="font-semibold text-ink-900">Total</dt>
          <dd className="font-display text-xl font-semibold text-ink-900">{formatExact(booking.total)}</dd>
        </div>
      </dl>
      <ButtonLink href={whatsappLink(askStatusMessage(booking.number))} target="_blank" rel="noreferrer" size="sm" variant="outline" className="mt-4 w-full">
        <MessageCircle className="h-4 w-4" /> Ask for the status now
      </ButtonLink>
    </div>
  );
}
