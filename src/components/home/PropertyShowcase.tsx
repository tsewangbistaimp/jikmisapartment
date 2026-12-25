import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PROPERTY_GALLERY } from "@/data/content";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { Container, Section, SectionHeading } from "@/components/ui/layout-primitives";
import { ButtonLink } from "@/components/ui/button";

// A curated slice of the real property gallery — rooftop views and the
// surrounding property — so Home gives visitors a genuine feel for the
// place before asking anyone to book. The full set lives on the Gallery
// page; no new images or content, just reusing what's already there.
const SHOWCASE_PHOTOS = PROPERTY_GALLERY.slice(0, 6);

export function PropertyShowcase() {
  return (
    <Section>
      <Container className="grid grid-cols-[minmax(0,1fr)] gap-y-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:gap-x-6 lg:gap-y-8">
        <SectionHeading
          eyebrow="Around Jikmis"
          title="Rooftop Views & Everyday Moments"
          description="A real look at the rooftop, the surrounding neighborhood, and life around the property."
        />
        <motion.div
          variants={staggerContainer(50)}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-80px" }}
          className="swipe-row gap-3 sm:col-span-2 sm:grid sm:grid-cols-3"
        >
          {SHOWCASE_PHOTOS.map((photo) => (
            <motion.div key={photo.url} variants={staggerItem} className="group h-[210px] w-[170px] overflow-hidden rounded-2xl sm:aspect-square sm:h-auto sm:w-auto">
              <img
                src={photo.url}
                alt={photo.caption}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[260ms] group-hover:scale-105"
              />
            </motion.div>
          ))}
        </motion.div>

        <div className="sm:col-start-2 sm:row-start-1">
          <ButtonLink to="/gallery" variant="outline" className="w-full sm:w-auto">
              View Full Gallery <ArrowRight className="h-4 w-4" />
            </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
