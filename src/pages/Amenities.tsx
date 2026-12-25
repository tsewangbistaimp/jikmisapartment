import { motion } from "framer-motion";
import { useServices } from "@/hooks/useServices";
import { useSEO } from "@/hooks/useSEO";
import { AMENITIES } from "@/data/content";
import { formatCurrency } from "@/lib/money";
import { cn } from "@/lib/utils";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { Container, Section, SectionHeading } from "@/components/ui/layout-primitives";
import { Skeleton } from "@/components/ui/misc";

export default function Amenities() {
  useSEO("Amenities", "Wi-Fi, kitchen, hot water, and everything you need at Jikmis Apartment in Boudha — plus optional add-on services.");
  const { services, loading } = useServices();

  return (
    <div>
      <div className="page-hero">
        <Container>
          <p className="type-label">Amenities</p>
          <h1 className="mt-2 type-h1 text-ink-900">Everything You Need</h1>
        </Container>
      </div>

      <Section>
        <Container>
          <SectionHeading eyebrow="Included in Every Stay" title="Apartment Amenities" />
          <motion.div
            variants={staggerContainer(50)}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:mt-8 lg:grid-cols-4 lg:gap-5"
          >
            {AMENITIES.map((a) => (
              <motion.div key={a.label} variants={staggerItem} className="soft-card flex flex-col items-start gap-3.5 rounded-3xl p-4 sm:p-5 lg:p-6">
                <div className="icon-circle">
                  <a.icon />
                </div>
                <p className="type-item text-ink-900">{a.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeading eyebrow="Available on Request" title="Optional Add-on Services" description="Arrange these directly with our front desk during your stay." />
          <div className={cn("mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-8 lg:gap-5", loading && "opacity-60")}>
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-18 w-full rounded-3xl bg-surface" />)
              : services.map((s) => (
                  <div key={s.id} className="soft-card flex items-center justify-between gap-4 rounded-3xl p-5 lg:p-6">
                    <span className="type-item text-ink-900">{s.name}</span>
                    <span className="type-card shrink-0 text-ink-900">{formatCurrency(s.price)}</span>
                  </div>
                ))}
          </div>
        </Container>
      </Section>
    </div>
  );
}
