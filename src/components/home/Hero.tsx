import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/layout-primitives";
import { useMedia } from "@/hooks/useMedia";

// Rooftop shot plus two real room photos, so the hero shows the property
// and the rooms guests are actually booking.
const HERO_IMAGES = [
  { src: "/images/jikmis/banner/jikmis-banner-boudha-sunset.jpg", alt: "Boudhanath Stupa at sunset, seen from Jikmis Apartment" },
  { src: "/images/jikmis/gallery/jikmis-rooftop-terrace-view.jpg", alt: "Rooftop terrace at Jikmis Apartment" },
  { src: "/images/jikmis/family-room-living.jpeg", alt: "Family Room living area at Jikmis Apartment" },
  { src: "/images/jikmis/double-studio-lounge.jpeg", alt: "Double Studio lounge at Jikmis Apartment" },
];

const SLIDE_INTERVAL_MS = 5000;

function HeroSlideshow({ images = HERO_IMAGES }: { images?: { src: string; alt: string }[] }) {
  const [index, setIndex] = React.useState(0);
  const reduceMotion = useReducedMotion();
  const HERO_IMAGES = images;
  const count = HERO_IMAGES.length;
  const listKey = HERO_IMAGES.map((i) => i.src).join("|"); // changes only when the images really change

  // Restart from the first slide whenever the list of images changes (e.g.
  // when the admin-managed banner arrives after the page has loaded), and
  // always step through the *current* list, never an old one.
  React.useEffect(() => {
    setIndex(0);
    if (count < 2 || reduceMotion) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), SLIDE_INTERVAL_MS);
    return () => clearInterval(id);
  }, [count, listKey, reduceMotion]);

  // Safety net: never read past the end of the list.
  const current = HERO_IMAGES[index] ?? HERO_IMAGES[0];
  if (!current) return null;

  return (
    <div className="absolute inset-0">
      <AnimatePresence mode="sync">
        <motion.img
          key={current.src}
          src={current.src}
          alt={current.alt}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>
      <div className="absolute bottom-6 left-5 z-10 flex gap-1.5 lg:bottom-9 lg:left-12">
        {HERO_IMAGES.map((img, i) => (
          <button
            key={img.src}
            onClick={() => setIndex(i)}
            aria-label={`Show slide ${i + 1}`}
            className={`relative h-[5px] rounded-full transition-all duration-[260ms] before:absolute before:-inset-x-[3px] before:-inset-y-3 ${i === index ? "w-6 bg-white" : "w-2 bg-white/50"}`}
          />
        ))}
      </div>
    </div>
  );
}

export function Hero() {
  const reduceMotion = useReducedMotion();
  // Admin-managed banner (Media Management → "Home Banner"): a video wins,
  // then banner images; with nothing enabled the original slideshow shows.
  const { items: banner } = useMedia(["banner"]);
  const bannerVideo = banner.find((m) => m.media_type === "video");
  const bannerImages = banner.filter((m) => m.media_type === "image").map((m) => ({ src: m.file_url, alt: m.caption || m.title }));
  return (
    <section className="pb-5 pt-[92px] lg:pb-0 lg:pt-[108px]">
      <Container>
        <div className="relative flex min-h-[480px] items-end overflow-hidden rounded-3xl bg-navy-900 lg:min-h-[560px] lg:rounded-4xl">
          {bannerVideo ? (
            <video
              key={bannerVideo.file_url}
              src={bannerVideo.file_url}
              autoPlay={!reduceMotion}
              muted
              loop
              playsInline
              preload="auto"
              aria-label={bannerVideo.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <HeroSlideshow images={bannerImages.length > 0 ? bannerImages : HERO_IMAGES} />
          )}
          {/* A dark fade over the photo, so the white text is easy to read. */}
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,.2),rgba(22,22,24,.6)_18%,rgba(22,22,24,.88))]" />

          <div className="relative z-20 mb-14 w-full max-w-[640px] px-5 pt-28 text-white lg:mb-20 lg:box-content lg:px-12 lg:pt-24">
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.215, 0.61, 0.355, 1] }}>
              <div className="mb-3 flex items-start gap-2 text-white lg:mb-4">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="text-[13px] font-medium leading-normal text-white">Jikmis Apartment · Boudha, Kathmandu — steps from Boudhanath Stupa</span>
              </div>

              <h1 className="font-display text-[32px] font-bold leading-[1.12] tracking-[-0.03em] lg:text-[56px] lg:leading-[1.08]">
                Your Apartment in Boudha, <span className="text-white">Steps From the Stupa</span>
              </h1>
              <p className="type-body mt-4 max-w-xl text-white">
                Jikmis Apartment offers fully-equipped serviced apartments in Boudha, Kathmandu, designed for comfort whether you're staying a night or a month. Book directly, always at our best rate.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-8">
                <ButtonLink to="/rooms" size="lg" className="w-full sm:w-auto">
                    Check Availability <ArrowRight className="h-4 w-4" />
                  </ButtonLink>
                <ButtonLink to="/about" size="lg" variant="outlineLight" className="w-full sm:w-auto">
                    Discover More
                  </ButtonLink>
              </div>
            </motion.div>
          </div>
        </div>
      </Container>
    </section>
  );
}
