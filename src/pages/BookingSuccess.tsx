import { useLocation, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock3 } from "lucide-react";
import { fadeUp } from "@/lib/motion";
import { useSavedBookings, type SavedBooking } from "@/lib/saved-bookings";
import { useSEO } from "@/hooks/useSEO";
import { Container, Section } from "@/components/ui/layout-primitives";
import { ButtonLink } from "@/components/ui/button";
import { AdvanceCard } from "@/components/booking/AdvanceCard";
import { ArrivalCard } from "@/components/booking/ArrivalCard";
import { ChangeCancelButton, ChangeCancelRules } from "@/components/booking/ChangeCancel";
import { SavedBookingDetails } from "@/components/booking/SavedBookingDetails";

export default function BookingSuccess() {
  useSEO("Booking request sent");
  const location = useLocation() as { state?: { booking?: SavedBooking } | null };
  const saved = useSavedBookings();
  // Opened again later (a bookmark, a new tab): show the newest saved request.
  const booking = location.state?.booking ?? saved[0];

  if (!booking) return <Navigate to="/my-bookings" replace />;

  return (
    <Section className="pt-28 sm:pt-32">
      <Container className="max-w-xl">
        <motion.div variants={fadeUp} initial="initial" animate="animate" className="space-y-6">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <Clock3 className="h-9 w-9" />
            </div>
            <h1 className="mt-6 font-display text-3xl font-semibold text-ink-900">Your request is sent</h1>
            <p className="mt-2 text-slate-600">
              This is a request, not a confirmed booking yet. We confirm it after your advance payment. We also email you the details, so please check your
              inbox and spam folder.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-surface p-6 shadow-lg">
            <SavedBookingDetails booking={booking} />
          </div>

          <AdvanceCard booking={booking} />
          <ArrivalCard />

          <section className="rounded-3xl border border-slate-100 bg-surface p-5 sm:p-6">
            <h2 className="font-display text-xl font-semibold text-ink-900">Change or cancel</h2>
            <div className="mt-3">
              <ChangeCancelRules />
            </div>
            <ChangeCancelButton bookingNumber={booking.number} className="mt-4" />
          </section>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink to="/my-bookings">My bookings</ButtonLink>
            <ButtonLink to="/" variant="outline">
              Back to Home
            </ButtonLink>
          </div>
        </motion.div>
      </Container>
    </Section>
  );
}
