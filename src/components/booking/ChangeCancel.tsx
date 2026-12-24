import { MessageCircle } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { changeOrCancelMessage, whatsappLink } from "@/lib/whatsapp";

/** The rules in short, used on the Terms, result and My bookings pages. */
export function ChangeCancelRules({ className }: { className?: string }) {
  return (
    <ul className={className ?? "list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600"}>
      <li>To change or cancel, write to us on WhatsApp. Only our team can change or cancel a booking.</li>
      <li>Your booking stays as it is until our team answers you.</li>
      <li>Cancelling does not send money back automatically. Our team decides about a refund and records it separately.</li>
      <li>Contact us. Our team will tell you what applies to your booking.</li>
    </ul>
  );
}

export function ChangeCancelButton({ bookingNumber, className }: { bookingNumber: string; className?: string }) {
  return (
    <ButtonLink href={whatsappLink(changeOrCancelMessage(bookingNumber))} target="_blank" rel="noreferrer" variant="outline" size="sm" className={className}>
      <MessageCircle className="h-4 w-4" /> Change or cancel
    </ButtonLink>
  );
}
