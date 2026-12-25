import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { NEARBY_ATTRACTIONS, SITE } from "@/data/content";
import { useSEO } from "@/hooks/useSEO";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { Container, Section, SectionHeading } from "@/components/ui/layout-primitives";

export default function NearbyAttractions() {
  useSEO("Nearby Attractions", "Everything worth seeing near Jikmis Apartment, our apartment in Boudha, Kathmandu.");
  return (
    <div>
      <div className="page-hero">
        <Container>
          <p className="type-label">Explore</p>
          <h1 className="mt-2 type-h1 text-ink-900">Nearby Attractions</h1>
        </Container>
      </div>

      <Section>
        <Container>
          <SectionHeading eyebrow="Around The Neighborhood" title="What's Close By" description={`Everything within easy reach of ${SITE.address}.`} />

          <motion.div
            variants={staggerContainer(50)}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="mt-6 grid grid-cols-1 gap-3 lg:mt-8 lg:grid-cols-2 lg:gap-5"
          >
            {NEARBY_ATTRACTIONS.map((a) => (
              <motion.div
                key={a.name}
                variants={staggerItem}
                className="soft-card flex items-start gap-3.5 rounded-3xl p-5 lg:p-6"
              >
                <div className="icon-circle">
                  <MapPin />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="type-item text-ink-900">{a.name}</p>
                    <span className="pill bg-soft text-ink-500">{a.distance}</span>
                  </div>
                  <p className="type-body mt-1 text-slate-500">{a.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </Container>
      </Section>
    </div>
  );
}
