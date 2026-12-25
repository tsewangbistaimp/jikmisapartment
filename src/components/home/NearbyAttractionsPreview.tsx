import { motion } from "framer-motion";
import { MapPin, ArrowRight } from "lucide-react";
import { NEARBY_ATTRACTIONS } from "@/data/content";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { Container, Section, SectionHeading } from "@/components/ui/layout-primitives";
import { ButtonLink } from "@/components/ui/button";

export function NearbyAttractionsPreview() {
  return (
    <Section>
      <Container className="grid grid-cols-[minmax(0,1fr)] gap-y-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:gap-x-6 lg:gap-y-8">
        <SectionHeading eyebrow="Nearby" title="Everything Is Close By" />

        <motion.div
          variants={staggerContainer(50)}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-80px" }}
          className="grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
        >
          {NEARBY_ATTRACTIONS.map((a) => (
            <motion.div key={a.name} variants={staggerItem} className="soft-card rounded-3xl p-5 lg:p-6">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <p className="type-item text-ink-900">{a.name}</p>
                <span className="pill bg-soft text-ink-500">
                  <MapPin className="h-3 w-3" /> {a.distance}
                </span>
              </div>
              <p className="type-body mt-2 text-slate-500">{a.description}</p>
            </motion.div>
          ))}
        </motion.div>

        <div className="sm:col-start-2 sm:row-start-1">
          <ButtonLink to="/nearby" variant="outline" className="w-full sm:w-auto">
              Explore the Neighborhood <ArrowRight className="h-4 w-4" />
            </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
