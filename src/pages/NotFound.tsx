import { motion } from "framer-motion";
import { Compass } from "lucide-react";
import { fadeUp } from "@/lib/motion";
import { ButtonLink } from "@/components/ui/button";
import { useSEO } from "@/hooks/useSEO";

export default function NotFound() {
  useSEO("Page Not Found");
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-page px-4 text-center text-ink-900">
      <motion.div variants={fadeUp} initial="initial" animate="animate" className="flex flex-col items-center">
        <div className="icon-circle size-18 [&>svg]:size-9">
          <Compass />
        </div>
        <p className="mt-6 font-display text-6xl font-bold tracking-[-0.035em]">404</p>
        <p className="type-body mt-2 text-slate-500">This page doesn't exist.</p>
        <ButtonLink to="/" className="mt-8">Back to Home</ButtonLink>
      </motion.div>
    </div>
  );
}
