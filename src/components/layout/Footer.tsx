import { Link } from "react-router-dom";
import { Building2, MapPin, Phone, Mail, Clock } from "lucide-react";
import { SITE } from "@/data/content";
import { ThemePicker } from "@/components/layout/ThemePicker";
import { Container } from "@/components/ui/layout-primitives";

// lucide-react no longer ships brand/social icons, so these are small inline SVGs.
function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.6 1.6-1.6h1.7V3.2C16.5 3.1 15.4 3 14.2 3c-2.6 0-4.4 1.6-4.4 4.5v2.3H7v3.2h2.8v8h3.7Z" />
    </svg>
  );
}

function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const FOOTER_LINKS = [
  { to: "/about", label: "About Us" },
  { to: "/rooms", label: "Rooms" },
  { to: "/gallery", label: "Gallery" },
  { to: "/amenities", label: "Amenities" },
  { to: "/nearby", label: "Nearby Attractions" },
  { to: "/jimkis-farm-donkhang", label: "Jimki's Farm & Donkhang" },
  { to: "/my-bookings", label: "My bookings" },
  { to: "/contact", label: "Contact" },
];

const LEGAL_LINKS = [
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms & Conditions" },
];

export function Footer() {
  return (
    <footer className="relative mt-5 rounded-t-4xl bg-navy-900 pb-[calc(68px+env(safe-area-inset-bottom))] text-navy-300 dark:border-t dark:border-navy-700 lg:mt-9 lg:pb-0">
      <Container className="grid grid-cols-1 gap-10 py-12 lg:py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-gold-500 to-gold-600 text-white">
              <Building2 className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-[-0.01em] text-white">{SITE.name}</span>
          </Link>
          <p className="mt-4 text-[15px] leading-relaxed text-navy-300">
            {SITE.tagline} in the heart of the city — comfortable, fully-equipped apartments with the personal service of a boutique hotel.
          </p>
          <div className="mt-5 flex gap-3">
            <a href={SITE.social.facebook} aria-label="Facebook" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20">
              <FacebookIcon className="h-4 w-4" />
            </a>
            <a href={SITE.social.instagram} aria-label="Instagram" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20">
              <InstagramIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <p className="mb-4 text-[15px] font-bold text-white">Explore</p>
          <ul className="space-y-2.5 text-[15px]">
            {FOOTER_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-navy-300 transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 text-[15px] font-bold text-white">Legal</p>
          <ul className="space-y-2.5 text-[15px]">
            {LEGAL_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-navy-300 transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 text-[15px] font-bold text-white">Contact</p>
          <ul className="space-y-3 text-[15px] text-navy-300">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" /> {SITE.address}
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gold-400" /> {SITE.phone}
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-gold-400" /> {SITE.email}
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-gold-400" /> {SITE.openingHours}
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/10 py-6">
        <Container>
          {/* The space on the right is for the chat button. */}
          <div className="flex flex-col items-start justify-between gap-3 pr-18 text-[13px] text-navy-300 sm:flex-row sm:items-center min-[1400px]:pr-0">
          <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          <ThemePicker />
          <p>Reservations powered by the Jikmis Apartment booking system.</p>
          </div>
        </Container>
      </div>
    </footer>
  );
}
