import { motion } from "framer-motion";
import { BadgeCheck, MapPinned, Clock3, Sparkles } from "lucide-react";
import { WHY_CHOOSE_US } from "@/data/content";
import { Container, Section, SectionHeading } from "@/components/ui/layout-primitives";
import { staggerContainer, staggerItem } from "@/lib/motion";

const ICONS = [BadgeCheck, MapPinned, Clock3, Sparkles];

export function WhyChooseUs() {
  return (
    <Section>
      <Container>
        <SectionHeading eyebrow="Why Choose Us" title="The Jikmis Apartment Difference" />

        <motion.div
          variants={staggerContainer(50)}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-80px" }}
          className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-8 lg:grid-cols-4 lg:gap-5"
        >
          {WHY_CHOOSE_US.map((item, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <motion.div key={item.title} variants={staggerItem} className="soft-card flex items-start gap-3.5 rounded-3xl p-5 lg:flex-col lg:gap-5 lg:p-6">
                <div className="icon-circle">
                  <Icon />
                </div>
                <div className="min-w-0">
                  <p className="type-item text-ink-900">{item.title}</p>
                  <p className="type-body mt-1 text-slate-500">{item.description}</p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </Container>
    </Section>
  );
}
