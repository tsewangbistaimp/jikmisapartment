import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import { TESTIMONIALS } from "@/data/content";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { Container, Section, SectionHeading } from "@/components/ui/layout-primitives";

export function Testimonials() {
  if (TESTIMONIALS.length === 0) return null; // hidden until there are real reviews
  return (
    <Section>
      <Container>
        <SectionHeading eyebrow="Guest Reviews" title="What Our Guests Say" />

        <motion.div
          variants={staggerContainer(50)}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-80px" }}
          className="mt-6 grid grid-cols-1 gap-3 lg:mt-8 lg:grid-cols-3 lg:gap-5"
        >
          {TESTIMONIALS.map((t) => (
            <motion.div key={t.name} variants={staggerItem} className="soft-card relative rounded-3xl p-5 lg:p-6">
              <Quote className="h-8 w-8 text-accent-600" />
              <p className="type-body mt-4 text-slate-600">"{t.quote}"</p>
              <div className="mt-6 flex items-center justify-between">
                <div>
                  <p className="type-item text-ink-900">{t.name}</p>
                  <p className="type-small text-slate-500">{t.origin}</p>
                </div>
                <div className="flex gap-0.5 text-accent-600">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

      </Container>
    </Section>
  );
}
