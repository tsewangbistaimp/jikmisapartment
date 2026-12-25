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
import { EsewaPayBox } from "@/components/payment/EsewaPayBox";
import { useGoogleGuest } from "@/hooks/useGoogleGuest";

/** Online eSewa payment stays hidden until the owner turns it on
 *  (VITE_ESEWA_ENABLED=true). The QR code card below always shows. */
const ESEWA_ENABLED = import.meta.env.VITE_ESEWA_ENABLED === "true";

export default function BookingSuccess() {
  useSEO("Booking request sent");
  const location = useLocation() as { state?: { booking?: SavedBooking } | null };
  const saved = useSavedBookings();
  // Opened again later (a bookmark, a new tab): show the newest saved request.
  const booking = location.state?.booking ?? saved[0];
  const { guest } = useGoogleGuest();

  if (!booking) return <Navigate to="/my-bookings" replace />;

  return (
    <Section className="pt-[104px] lg:pt-[132px]">
      <Container className="max-w-xl">
        <motion.div variants={fadeUp} initial="initial" animate="animate" className="space-y-3 lg:space-y-5">
          <div className="pb-3 text-center">
            <div className="icon-circle mx-auto size-18 [&>svg]:size-9">
              <Clock3 />
            </div>
            <h1 className="mt-5 font-display text-[25px] font-bold leading-tight tracking-[-0.02em] text-ink-900">Your request is sent</h1>
            <p className="type-body mt-2 text-slate-500">
              This is a request, not a confirmed booking yet. We confirm it after your advance payment. We also email you the details, so please check your
              inbox and spam folder.
            </p>
          </div>

          <div className="soft-card rounded-3xl p-5 lg:p-6">
            <SavedBookingDetails booking={booking} />
          </div>

          {ESEWA_ENABLED && guest && <EsewaPayBox booking={booking} />}
          <AdvanceCard booking={booking} />
          <ArrivalCard />

          <section className="soft-card rounded-3xl p-5 lg:p-6">
            <h2 className="type-card text-ink-900">Change or cancel</h2>
            <div className="mt-3">
              <ChangeCancelRules />
            </div>
            <ChangeCancelButton bookingNumber={booking.number} className="mt-4" />
          </section>

          <div className="flex flex-col justify-center gap-3 pt-3 sm:flex-row">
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
