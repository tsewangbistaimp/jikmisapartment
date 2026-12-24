import * as React from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeButton, ThemePicker } from "@/components/layout/ThemePicker";
import { ButtonLink } from "@/components/ui/button";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/rooms", label: "Rooms" },
  { to: "/gallery", label: "Gallery" },
  { to: "/amenities", label: "Amenities" },
  { to: "/jimkis-farm-donkhang", label: "Partners" },
  { to: "/contact", label: "Contact" },
  { to: "/my-bookings", label: "My bookings" },
];

export function Navbar() {
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => setMobileOpen(false), [location.pathname]);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const solid = scrolled || !isHome;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        solid ? "glass-surface shadow-sm" : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-navy-600 to-navy-800 text-gold-300 shadow-sm"
            )}
          >
            <Building2 className="h-5 w-5" />
          </span>
          <span className={cn("font-display text-lg font-semibold tracking-wide", solid ? "text-ink-900" : "text-white lg:text-ink-900")}>
            Jikmis Apartment
          </span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex xl:gap-8">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  "whitespace-nowrap text-sm font-medium tracking-wide transition-colors",
                  "text-ink-700 hover:text-accent-600",
                  isActive && "text-accent-600"
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeButton />
          <ButtonLink to="/rooms" size="sm">Book Now</ButtonLink>
        </div>

        <button
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Menu"
          aria-expanded={mobileOpen}
          className={cn("flex h-10 w-10 items-center justify-center rounded-full lg:hidden", solid ? "text-ink-800" : "text-white")}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden bg-surface shadow-lg lg:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 pb-6 pt-2">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    cn(
                      "rounded-xl px-3 py-3 text-sm font-medium text-ink-700",
                      isActive && "bg-ink-50 text-accent-600"
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-2 flex items-center justify-between px-3 text-sm font-medium text-ink-700">
                Appearance <ThemePicker />
              </div>
              <ButtonLink to="/rooms" className="mt-3 w-full">Book Now</ButtonLink>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
