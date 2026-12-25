import { Clock, IdCard, MapPin, Phone } from "lucide-react";
import { SITE } from "@/data/content";
import { telLink } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";

export function ArrivalCard() {
  return (
    <section aria-label="Your arrival" className="soft-card rounded-3xl p-5 lg:p-6">
      <h3 className="type-card text-ink-900">Your arrival</h3>
      <ul className="type-body mt-4 space-y-3.5 text-slate-600">
        <li className="flex items-start gap-3">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent-600" />
          Check-in from {SITE.checkInTime}. Check-out before {SITE.checkOutTime}.
        </li>
        <li className="flex items-start gap-3">
          <IdCard className="mt-0.5 h-5 w-5 shrink-0 text-accent-600" />
          Bring an ID for every guest: a passport, citizenship card or other government ID.
        </li>
        <li className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent-600" />
          {SITE.address}
        </li>
      </ul>
      <div className="mt-5 flex flex-wrap gap-2">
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
