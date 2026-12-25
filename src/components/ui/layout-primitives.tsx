import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { fadeUp } from "@/lib/motion";

export function Container({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-[1264px] px-4 sm:px-6 lg:px-8", className)} {...props} />;
}

/** Two sections after each other give 40px of space, and 72px on desktop. */
export function Section({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <section className={cn("py-5 lg:py-9", className)} {...props} />;
}

export function Eyebrow({ className, children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <div className={cn("mb-2", className)} {...props}>
      <p className="type-label">{children}</p>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={fadeUp}
      initial="initial"
      whileInView="animate"
      viewport={{ once: true, margin: "-80px" }}
      className={className}
    >
      {eyebrow && <p className="type-label mb-2">{eyebrow}</p>}
      <h2 className="type-h2 text-ink-900">{title}</h2>
      {description && <p className="type-body mt-3 max-w-[700px] text-slate-500">{description}</p>}
    </motion.div>
  );
}
