import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { fadeUp } from "@/lib/motion";
import { WHY_CHOOSE_US } from "@/data/content";
import { useSEO } from "@/hooks/useSEO";
import { Container, Section, SectionHeading } from "@/components/ui/layout-primitives";

const ABOUT_IMAGE = "/images/jikmis/gallery/jikmis-rooftop-stupa-sunset.jpg";

export default function About() {
  useSEO("About Us", "Learn about Jikmis Apartment, a comfortable, fully-equipped serviced apartment in Boudha, Kathmandu, with a personal touch.");

  return (
    <div>
      <div className="page-hero">
        <Container>
          <p className="type-label">About Us</p>
          <h1 className="mt-2 type-h1 text-ink-900">The Jikmis Apartment Story</h1>
        </Container>
      </div>

      <Section>
        <Container className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <motion.div variants={fadeUp} initial="initial" whileInView="animate" viewport={{ once: true }}>
            <SectionHeading
              eyebrow="Our Story"
              title="Comfort, Consistency, and a Personal Touch"
              description={
                <>
                  Jikmis Apartment was built around a simple idea: travelers deserve a place that feels like home, run with the
                  attentiveness of a boutique hotel. Tucked in Boudha, a 3-5 minute walk from Boudhanath Stupa, every apartment is
                  thoughtfully maintained and personally checked before each guest arrives — and we're always just a WhatsApp
                  message or phone call away for anything you need during your stay.
                </>
              }
            />
            <ul className="soft-card mt-6 space-y-4 rounded-3xl p-5 lg:p-6">
              {WHY_CHOOSE_US.map((item) => (
                <li key={item.title} className="type-body flex items-start gap-3 text-slate-500">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-600" />
                  <span>
                    <span className="font-bold text-ink-900">{item.title}.</span> {item.description}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="overflow-hidden rounded-3xl lg:rounded-4xl"
          >
            <img src={ABOUT_IMAGE} alt="Rooftop view of Boudhanath Stupa at sunset from Jikmis Apartment" className="h-full w-full object-cover" />
          </motion.div>
        </Container>
      </Section>

    </div>
  );
}
