import { ArrowRight, CalendarDays } from "lucide-react";
import { nextStay, useSavedBookings } from "@/lib/saved-bookings";
import { formatDate, todayInNepal } from "@/lib/dates";
import { Container } from "@/components/ui/layout-primitives";
import { ButtonLink } from "@/components/ui/button";

/** Shown only when a request sent from this browser has not ended. */
export function NextStay() {
  const stay = nextStay(useSavedBookings(), todayInNepal());
  if (!stay) return null;
  return (
    <Container className="pt-10">
      <section aria-label="Your next stay" className="soft-card flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-4">
          <CalendarDays className="mt-1 h-6 w-6 shrink-0 text-gold-500" />
          <div>
            <h2 className="font-display text-xl font-semibold text-ink-900">Your next stay</h2>
            <p className="mt-1 text-sm text-slate-600">
              Room {stay.roomNumber} · {formatDate(stay.checkIn)} → {formatDate(stay.checkOut)} · {stay.number}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Pending confirmation, when you booked</p>
          </div>
        </div>
        <ButtonLink to="/my-bookings" size="sm">
          My bookings <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </section>
    </Container>
  );
}
