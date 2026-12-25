import { NavLink } from "react-router-dom";
import { Home, BedDouble, Images, Sparkles, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// App-style tab bar shown on phones and tablets only (hidden on
// desktop). It links to existing pages — nothing new.
const TABS = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/rooms", label: "Rooms", icon: BedDouble },
  { to: "/gallery", label: "Gallery", icon: Images },
  { to: "/amenities", label: "Amenities", icon: Sparkles },
  { to: "/contact", label: "Contact", icon: MessageCircle },
];

export function MobileTabBar() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 rounded-t-4xl bg-surface/84 px-4 py-3 shadow-[0_0_18px_rgba(0,0,0,0.14)] backdrop-blur-[18px] lg:hidden"
      style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-[520px] items-center justify-between">
        {TABS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} aria-label={label} className="rounded-full">
            {({ isActive }) => (
              <span className={cn("flex items-center rounded-full transition-colors duration-[260ms]", isActive && "bg-soft")}>
                <span
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-[260ms]",
                    isActive ? "bg-gold-500 text-white" : "text-ink-900"
                  )}
                >
                  <Icon className="h-6 w-6" strokeWidth={1.75} />
                </span>
                {/* Closed items have no width here, so the label slides open. */}
                <span
                  className={cn(
                    "overflow-hidden whitespace-nowrap text-sm font-extrabold text-ink-900 transition-[max-width,opacity] duration-[260ms] max-[359px]:hidden",
                    isActive ? "max-w-32 opacity-100" : "max-w-0 opacity-0"
                  )}
                >
                  <span className="block pl-2 pr-4">{label}</span>
                </span>
              </span>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
