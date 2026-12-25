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
    <article aria-label={`Booking ${booking.number}`} className="space-y-3 lg:space-y-5">
      <div className="soft-card rounded-3xl p-5 lg:p-6">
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
      <div className="page-hero">
        <Container className="max-w-xl">
          <h1 className="type-h1 text-ink-900">My bookings</h1>
          <p className="type-body mt-3 max-w-[700px] text-slate-500">Only bookings sent from this browser are shown here.</p>
        </Container>
      </div>

      <Section>
        <Container className="max-w-xl space-y-3 lg:space-y-5">
          {bookings.length === 0 && (
            <div className="space-y-2 text-center">
              <EmptyState title="No bookings here yet" description="If you booked on another phone or browser, look in your email for the details." />
              <ButtonLink to="/rooms">See our rooms</ButtonLink>
            </div>
          )}

          {open.map((b) => (
            <BookingCard key={b.number} booking={b} ended={false} />
          ))}
          {open.length > 0 && <ArrivalCard />}

          {bookings.length > 0 && (
            <section className="soft-card rounded-3xl p-5 lg:p-6">
              <h2 className="type-card text-ink-900">Change or cancel</h2>
              <div className="mt-3">
                <ChangeCancelRules />
              </div>
            </section>
          )}

          {ended.length > 0 && (
            <section className="space-y-4 pt-6">
              <h2 className="type-h2 text-ink-900">Past dates</h2>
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
