import { motion } from "framer-motion";
import { Phone, Globe, Home as HomeIcon, Leaf, Apple, Truck } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { Container, Section, SectionHeading } from "@/components/ui/layout-primitives";

const DONKHANG_CARD = {
  title: "Jikmi's Donkhang — Apartment & Cafe",
  description: "Comfort. Hospitality. A home away from home — right by Boudhanath Stupa.",
  icon: HomeIcon,
  items: [
    { icon: Phone, label: "9843804385 / 9708538395" },
    { icon: HomeIcon, label: "Boudha Srijana Tole, Kathmandu" },
  ],
};

const FARM_CARD = {
  title: "Jimki's Farm — Mustang Apple & Alu Supply",
  description: "Quality produce straight from the highlands of Mustang.",
  icon: Leaf,
  items: [
    { icon: Phone, label: "9849278045 / 9843804385" },
    { icon: Globe, label: "Fresh from our farm, delivered locally" },
  ],
};

const FARM_HIGHLIGHTS = [
  { icon: Leaf, label: "Fresh From Our Farm" },
  { icon: Apple, label: "Natural & Healthy" },
  { icon: Truck, label: "Supporting Local Farmers" },
];

export default function JimkisFarmDonkhang() {
  useSEO(
    "Jimki's Farm & Donkhang",
    "Jikmi's Donkhang Apartment & Cafe in Boudha, and Jimki's Farm — Mustang apple and potato supply from the highlands."
  );

  return (
    <div>
      <div className="page-hero">
        <Container className="max-w-5xl">
          <p className="type-label">Our Partners</p>
          <h1 className="mt-2 type-h1 text-ink-900">Jimki's Farm & Donkhang</h1>
          <p className="type-body mt-3 max-w-[700px] text-slate-500">
            Two family businesses under one name — a cozy apartment & cafe in Boudha, and quality Mustang
            produce supplied straight from the highlands.
          </p>
        </Container>
      </div>

      <Section>
        <Container className="max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.26, ease: [0.215, 0.61, 0.355, 1] }}
            className="overflow-hidden rounded-3xl lg:rounded-4xl"
          >
            <img
              src="/images/promo/jimkis-farm-donkhang.jpg"
              alt="Jikmi's Donkhang Apartment & Cafe in Boudha, and Jimki's Farm Mustang apple and potato supply"
              className="w-full"
              loading="lazy"
            />
          </motion.div>

          <SectionHeading
            className="mt-10 lg:mt-18"
            eyebrow="Get In Touch"
            title="Reach Either Business Directly"
            description="Whether you're booking a stay or sourcing fresh Mustang produce, here's how to reach us."
          />

          <motion.div
            variants={staggerContainer(50)}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-8 lg:gap-5"
          >
            {[DONKHANG_CARD, FARM_CARD].map((card) => (
              <motion.div
                key={card.title}
                variants={staggerItem}
                className="soft-card rounded-3xl p-5 lg:p-6"
              >
                <div className="icon-circle">
                  <card.icon />
                </div>
                <p className="mt-4 type-card text-ink-900">{card.title}</p>
                <p className="type-body mt-1 text-slate-500">{card.description}</p>
                <ul className="mt-4 space-y-2.5">
                  {card.items.map((item) => (
                    <li key={item.label} className="flex items-center type-body gap-2.5 text-ink-900">
                      <item.icon className="h-5 w-5 shrink-0 text-accent-600" />
                      {item.label}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>

          <div className="soft-card mt-3 flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:justify-around lg:mt-5 lg:p-6">
            {FARM_HIGHLIGHTS.map((h) => (
              <div key={h.label} className="flex items-center gap-2.5 text-[15px] font-semibold text-ink-900">
                <h.icon className="h-5.5 w-5.5 shrink-0 text-accent-600" strokeWidth={1.75} />
                {h.label}
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </div>
  );
}
