import { MapPin, Phone, Clock } from "lucide-react";
import { SITE } from "@/data/content";
import { Container, Section, SectionHeading } from "@/components/ui/layout-primitives";

export function LocationSection() {
  return (
    <Section>
      <Container>
        <div>
          <SectionHeading eyebrow="Location" title="Right Where You Want to Be" description="In the middle of it all, with easy access to shopping, dining, and the city's biggest attractions." />
          <ul className="soft-card type-body mt-6 space-y-4 rounded-3xl p-5 text-ink-900 lg:mt-8 lg:p-6">
            <li className="flex items-center gap-3.5">
              <span className="icon-circle"><MapPin /></span> {SITE.address}
            </li>
            <li className="flex items-center gap-3.5">
              <span className="icon-circle"><Phone /></span> {SITE.phone}
            </li>
            <li className="flex items-center gap-3.5">
              <span className="icon-circle"><Clock /></span> {SITE.openingHours}
            </li>
          </ul>
        </div>
      </Container>
    </Section>
  );
}
