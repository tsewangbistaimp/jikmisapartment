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
        "fixed inset-x-0 top-0 z-50",
        // The header looks the same at the top of Home and everywhere else.
        solid ? "text-white" : "text-white"
      )}
    >
      <div className="rounded-b-4xl bg-gold-500">
        <div className="mx-auto flex h-19 max-w-[1264px] items-center justify-between px-4 sm:px-6 lg:h-21 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-white text-white"
            >
              <Building2 className="h-5 w-5" />
            </span>
            <span className="whitespace-nowrap font-display text-lg font-extrabold tracking-[-0.01em] text-white">
              Jikmis Apartment
            </span>
          </Link>

          <nav className="hidden items-center lg:flex">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    "flex h-10 items-center whitespace-nowrap rounded-full px-2 text-sm font-semibold text-white transition-colors xl:px-3.5",
                    isActive ? "bg-black/18" : "hover:bg-black/10"
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <ThemeButton />
            <ButtonLink to="/rooms" size="sm" className="bg-white px-4 text-sm text-[#ae3a33] hover:bg-white/90 focus-visible:ring-white focus-visible:ring-offset-gold-500 xl:px-5">Book Now</ButtonLink>
          </div>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 lg:hidden"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.26, ease: [0.215, 0.61, 0.355, 1] }}
            className="soft-card scrollbar-none mx-2 mt-2 max-h-[calc(100dvh-240px)] overflow-y-auto overflow-x-hidden rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.14)] lg:hidden"
          >
            <nav className="flex flex-col gap-0.5 p-3">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    cn(
                      "flex h-13 shrink-0 items-center rounded-2xl px-4 text-base font-semibold text-ink-900 transition-colors",
                      isActive ? "bg-gold-50 text-accent-600" : "hover:bg-soft"
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-2 flex items-center justify-between px-4 text-base font-semibold text-ink-900">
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
