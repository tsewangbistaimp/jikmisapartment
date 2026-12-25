import { useSearchParams } from "react-router-dom";
import { Container, Section } from "@/components/ui/layout-primitives";
import { BookingForm } from "@/components/booking/BookingForm";
import { useSEO } from "@/hooks/useSEO";

export default function Booking() {
  useSEO("Book Online", "Reserve your apartment in Boudha directly with Jikmis Apartment — send a request and we confirm it after your advance payment.");
  const [searchParams] = useSearchParams();
  const roomId = searchParams.get("room") ?? undefined;

  return (
    // The cream page goes on behind the round corners of the footer.
    <div className="booking-look -mb-[52px] min-h-dvh pb-[72px] lg:-mb-[68px] lg:pb-[104px]">
      <div className="page-hero">
        <Container className="max-w-2xl">
          <p className="type-label">Reserve Your Stay</p>
          <h1 className="mt-2 type-h1 text-ink-900">Book Online</h1>
          <p className="type-body mt-3 max-w-[700px] text-slate-500">Send a request. We confirm it after your advance payment. Best rate guaranteed, no booking fees.</p>
        </Container>
      </div>

      <Section>
        <Container className="max-w-2xl">
          <BookingForm initialRoomId={roomId} />
        </Container>
      </Section>
    </div>
  );
}
