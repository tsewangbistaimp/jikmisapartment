import { useSavedBookings, type SavedBooking } from "@/lib/saved-bookings";
import { todayInNepal } from "@/lib/dates";
import { useSEO } from "@/hooks/useSEO";
import { Container, Section } from "@/components/ui/layout-primitives";
import { EmptyState } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { AdvanceCard } from "@/components/booking/AdvanceCard";
import { ArrivalCard } from "@/components/booking/ArrivalCard";
import { ChangeCancelButton, ChangeCancelRules } from "@/components/booking/ChangeCancel";
import { SavedBookingDetails } from "@/components/booking/SavedBookingDetails";

function BookingCard({ booking, ended }: { booking: SavedBooking; ended: boolean }) {
  return (
    <article aria-label={`Booking ${booking.number}`} className="space-y-4">
      <div className="rounded-3xl border border-slate-100 bg-surface p-6 shadow-lg">
        <SavedBookingDetails booking={booking} />
        {!ended && <ChangeCancelButton bookingNumber={booking.number} className="mt-2 w-full" />}
      </div>
      {!ended && <AdvanceCard booking={booking} />}
    </article>
  );
}

export default function MyBookings() {
  useSEO("My bookings", "See the booking requests you sent to Jikmis Apartment from this browser.");
  const bookings = useSavedBookings();
  const today = todayInNepal();
  const open = bookings.filter((b) => b.checkOut >= today);
  const ended = bookings.filter((b) => b.checkOut < today);

  return (
    <div>
      <div className="page-hero pb-12 pt-32 text-center sm:pt-40">
        <Container>
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">My bookings</h1>
          <p className="mx-auto mt-4 max-w-xl text-navy-200">Only bookings sent from this browser are shown here.</p>
        </Container>
      </div>

      <Section className="py-12 sm:py-16">
        <Container className="max-w-xl space-y-10">
          {bookings.length === 0 && (
            <div className="space-y-6 text-center">
              <EmptyState title="No bookings here yet" description="If you booked on another phone or browser, look in your email for the details." />
              <ButtonLink to="/rooms">See our rooms</ButtonLink>
            </div>
          )}

          {open.map((b) => (
            <BookingCard key={b.number} booking={b} ended={false} />
          ))}
          {open.length > 0 && <ArrivalCard />}

          {bookings.length > 0 && (
            <section className="rounded-3xl border border-slate-100 bg-surface p-5 sm:p-6">
              <h2 className="font-display text-xl font-semibold text-ink-900">Change or cancel</h2>
              <div className="mt-3">
                <ChangeCancelRules />
              </div>
            </section>
          )}

          {ended.length > 0 && (
            <section className="space-y-6">
              <h2 className="font-display text-2xl font-semibold text-ink-900">Past dates</h2>
              {ended.map((b) => (
                <BookingCard key={b.number} booking={b} ended />
              ))}
            </section>
          )}
        </Container>
      </Section>
    </div>
  );
}
