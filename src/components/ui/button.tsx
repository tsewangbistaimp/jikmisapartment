import * as React from "react";
import { Link } from "react-router-dom";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-gold-500 text-white shadow-[0_8px_20px_-8px_rgba(217,132,60,0.8)] hover:bg-gold-600",
        navy: "bg-navy-800 text-white shadow-sm hover:bg-navy-700",
        outline: "border border-ink-200 bg-surface/70 text-ink-800 hover:bg-surface",
        outlineLight: "border border-white/70 text-white hover:bg-white/10",
        ghost: "text-ink-700 hover:bg-ink-50",
      },
      size: {
        default: "h-12 px-6",
        sm: "h-10 px-4 text-xs",
        lg: "h-14 px-8 text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  }
);

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "children">,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  children?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, disabled, children, ...props }, ref) => (
    <motion.button
      ref={ref}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.15 }}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </motion.button>
  )
);
Button.displayName = "Button";

type ButtonLinkProps = VariantProps<typeof buttonVariants> &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> &
  ({ to: string; href?: never; state?: unknown } | { href: string; to?: never; state?: never });

/** A link that looks like a button: `to` for a page of this site, `href` for
 *  anything else. A <Button> inside a <Link> gives keyboard and screen reader
 *  users two stops for one action, so use this instead. */
export function ButtonLink({ className, variant, size, to, href, state, ...props }: ButtonLinkProps) {
  const classes = cn(buttonVariants({ variant, size }), "transition hover:-translate-y-px active:scale-[0.97]", className);
  return to !== undefined ? <Link to={to} state={state} className={classes} {...props} /> : <a href={href} className={classes} {...props} />;
}
