import { Clock, IdCard, MapPin, Phone } from "lucide-react";
import { SITE } from "@/data/content";
import { telLink } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";

export function ArrivalCard() {
  return (
    <section aria-label="Your arrival" className="rounded-3xl border border-slate-100 bg-surface p-5 sm:p-6">
      <h3 className="font-display text-xl font-semibold text-ink-900">Your arrival</h3>
      <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
        <li className="flex items-start gap-2.5">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
          Check-in from {SITE.checkInTime}. Check-out before {SITE.checkOutTime}.
        </li>
        <li className="flex items-start gap-2.5">
          <IdCard className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
          Bring an ID for every guest: a passport, citizenship card or other government ID.
        </li>
        <li className="flex items-start gap-2.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
          {SITE.address}
        </li>
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <ButtonLink href={SITE.mapLink} target="_blank" rel="noreferrer" variant="outline" size="sm">
          <MapPin className="h-4 w-4" /> Open map
        </ButtonLink>
        <ButtonLink href={telLink(SITE.callPhone)} variant="outline" size="sm">
          <Phone className="h-4 w-4" /> Call us
        </ButtonLink>
      </div>
    </section>
  );
}
