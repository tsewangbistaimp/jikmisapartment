import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useRooms } from "@/hooks/useRooms";
import { useSEO } from "@/hooks/useSEO";
import { staggerContainer, staggerItem, scaleFade, fadeIn } from "@/lib/motion";
import { Container, Section, SectionHeading } from "@/components/ui/layout-primitives";
import { PageSpinner, EmptyState } from "@/components/ui/misc";
import { PROPERTY_GALLERY } from "@/data/content";
import { useMedia } from "@/hooks/useMedia";
import { FilterButton } from "@/components/ui/filter-button";

type Filter = "all" | "rooms" | "places";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "rooms", label: "Rooms" },
  { key: "places", label: "Cafe, rooftop and more" },
];

export default function Gallery() {
  useSEO("Gallery", "Browse real photos of Jikmis Apartment, our serviced apartment in Boudha — rooms, cafe, and rooftop.");
  const { rooms, loading } = useRooms();
  // Admin-managed images (Media Management) replace the built-in list once at
  // least one is enabled; otherwise the original hardcoded photos still show.
  const { items: managed } = useMedia(["gallery", "cafe", "rooms"]);
  const managedImages = managed
    .filter((m) => m.media_type === "image")
    .map((m) => ({ url: m.file_url, caption: m.caption || m.title, isRoom: m.category === "rooms" }));
  const managedPlaces = managedImages.filter((m) => !m.isRoom);
  const roomPhotos = [
    ...rooms.filter((r) => r.image_url).map((r) => ({ url: r.image_url as string, caption: `Room ${r.room_number} — ${r.room_type}` })),
    ...managedImages.filter((m) => m.isRoom),
  ];
  const placePhotos = managedPlaces.length > 0 ? managedPlaces : PROPERTY_GALLERY;

  const [filter, setFilter] = React.useState<Filter>("all");
  const [active, setActive] = React.useState<{ url: string; caption: string } | null>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const openedFrom = React.useRef<HTMLElement | null>(null);

  // The large photo works with the keyboard: Escape closes it, and the focus
  // goes back to the photo it was opened from.
  React.useEffect(() => {
    if (!active) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "Tab") e.preventDefault(); // the close button is the only stop
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      openedFrom.current?.focus();
    };
  }, [active]);

  const photoGrid = (photos: { url: string; caption: string }[]) => (
    <motion.div variants={staggerContainer(50)} initial="initial" animate="animate" className="columns-1 gap-3 sm:columns-2 lg:columns-3">
      {photos.map((img, i) => (
        <motion.button
          key={`${i}-${img.url}`}
          type="button"
          variants={staggerItem}
          onClick={(e) => {
            openedFrom.current = e.currentTarget;
            setActive(img);
          }}
          aria-label={`Open photo: ${img.caption}`}
          className="mb-3 block w-full overflow-hidden rounded-2xl active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-400"
        >
          <img src={img.url} alt="" loading="lazy" className="w-full transition-transform duration-[260ms] hover:scale-105" />
        </motion.button>
      ))}
    </motion.div>
  );

  return (
    <div>
      <div className="page-hero">
        <Container>
          <p className="type-label">Gallery</p>
          <h1 className="mt-2 type-h1 text-ink-900">A Closer Look</h1>
          <p className="type-body mt-3 max-w-[700px] text-slate-500">Real photos of our apartments, straight from our room listings.</p>
        </Container>
      </div>

      <Section>
        <Container>
          <div role="group" aria-label="Show photos of" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {FILTERS.map((f) => (
              <FilterButton key={f.key} active={filter === f.key} onClick={() => setFilter(f.key)}>
                {f.label}
              </FilterButton>
            ))}
          </div>

          {filter !== "places" && (
            <div className="mt-8 lg:mt-12">
              <SectionHeading eyebrow="Rooms" title="Our Rooms" className="mb-6 lg:mb-8" />
              {loading ? (
                <PageSpinner />
              ) : roomPhotos.length === 0 ? (
                <EmptyState title="No photos yet" description="Photos are added by our team as rooms are photographed." />
              ) : (
                photoGrid(roomPhotos)
              )}
            </div>
          )}

          {filter !== "rooms" && (
            <div className="mt-8 lg:mt-12">
              <SectionHeading
                eyebrow="Around The Property"
                title="Cafe, Rooftop & Common Areas"
                description="A closer look at the shared spaces at Jikmis Apartment."
                className="mb-6 lg:mb-8"
              />
              {photoGrid(placePhotos)}
            </div>
          )}
        </Container>
      </Section>

      <AnimatePresence>
        {active && (
          <motion.div
            variants={fadeIn}
            initial="initial"
            animate="animate"
            exit="initial"
            role="dialog"
            aria-modal="true"
            aria-label={active.caption}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black p-4"
            onClick={() => setActive(null)}
          >
            <motion.div variants={scaleFade} initial="initial" animate="animate" exit="exit" className="relative max-h-[85vh] max-w-3xl">
              <img src={active.url} alt={active.caption} className="max-h-[85vh] rounded-2xl object-contain" />
              <p className="mt-3 text-center text-[15px] text-white">{active.caption}</p>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setActive(null)}
                aria-label="Close"
                className="absolute -top-4 right-0 flex h-11 w-11 items-center justify-center rounded-full bg-white text-navy-900"
              >
                <X className="h-5 w-5" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
