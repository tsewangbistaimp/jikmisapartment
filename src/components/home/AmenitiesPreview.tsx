import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { AMENITIES } from "@/data/content";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { Container, Section, SectionHeading } from "@/components/ui/layout-primitives";
import { ButtonLink } from "@/components/ui/button";

export function AmenitiesPreview() {
  return (
    <Section>
      <Container className="grid grid-cols-[minmax(0,1fr)] gap-y-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:gap-x-6 lg:gap-y-8">
        <SectionHeading eyebrow="Amenities" title="Everything You Need, Included" />

        <motion.div
          variants={staggerContainer(50)}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-80px" }}
          className="soft-card grid grid-cols-2 gap-x-4 gap-y-5 rounded-3xl p-5 sm:col-span-2 sm:grid-cols-3 lg:grid-cols-4 lg:gap-y-7 lg:p-6"
        >
          {AMENITIES.map((a) => (
            <motion.div
              key={a.label}
              variants={staggerItem}
              className="flex items-center gap-3"
            >
              <a.icon className="h-5.5 w-5.5 shrink-0 text-accent-600" strokeWidth={1.75} />
              <p className="min-w-0 text-[15px] font-medium leading-snug text-ink-900">{a.label}</p>
            </motion.div>
          ))}
        </motion.div>

        <div className="sm:col-start-2 sm:row-start-1">
          <ButtonLink to="/amenities" variant="outline" className="w-full sm:w-auto">
              View All Amenities <ArrowRight className="h-4 w-4" />
            </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
