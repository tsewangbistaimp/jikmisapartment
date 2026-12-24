import { motion, useReducedMotion } from "framer-motion";
import { PlayCircle, ArrowRight } from "lucide-react";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { TOUR_VIDEOS, getRoomTypeKey } from "@/data/content";
import { useRooms } from "@/hooks/useRooms";
import { useMedia } from "@/hooks/useMedia";
import { Container, Section, SectionHeading } from "@/components/ui/layout-primitives";
import { ButtonLink } from "@/components/ui/button";

// Moved here from the About page — this is the site's actual promotional
// video content (one clip per room type), now shown prominently on Home so
// visitors see it before the booking CTA. Same markup, same behavior.
export function VideoTour() {
  const { rooms } = useRooms();
  const reduceMotion = useReducedMotion();
  // Admin-managed tour videos replace the built-in clips once at least one is
  // enabled; otherwise the original hardcoded videos still play.
  const { items: managed } = useMedia(["video_tour"]);
  const managedVideos = managed.filter((m) => m.media_type === "video").map((m) => ({ src: m.file_url, title: m.title }));
  const tourVideos = managedVideos.length > 0 ? managedVideos : TOUR_VIDEOS;

  // Finds a live, bookable room matching this video's room type (e.g. the
  // "Single Studio Room" video matches any live room whose room_type
  // contains "single") so the button can deep-link straight into booking
  // that room. Falls back to the general Rooms page if none is available
  // right now (e.g. temporarily under maintenance).
  function bookingLinkFor(videoTitle: string) {
    const key = getRoomTypeKey(videoTitle);
    const match = key ? rooms.find((r) => getRoomTypeKey(r.room_type) === key && r.status !== "maintenance") : undefined;
    return match ? `/booking?room=${match.id}` : "/rooms";
  }

  return (
    <Section className="bg-ink-50/50">
      <Container>
        <SectionHeading
          eyebrow="Video Tour"
          title="Take a Look Around"
          description="A quick video walkthrough of Jikmis Apartment, filmed on-site."
          align="center"
        />
        <motion.div
          variants={staggerContainer(80)}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3"
        >
          {tourVideos.map((video) => (
            <motion.div key={video.src} variants={staggerItem} className="overflow-hidden rounded-2xl bg-transparent shadow-lg">
              <video
                autoPlay={!reduceMotion}
                controls={!!reduceMotion}
                muted
                loop
                playsInline
                preload="auto"
                aria-label={`Video tour of the ${video.title}`}
                className="aspect-[9/16] w-full bg-navy-900 object-cover"
              >
                <source src={video.src} type="video/mp4" />
              </video>
              <div className="px-4 py-3">
                <p className="flex items-center gap-2 text-sm font-medium text-ink-700">
                  <PlayCircle className="h-4 w-4 shrink-0 text-gold-500" /> {video.title}
                </p>
                <ButtonLink to={bookingLinkFor(video.title)} size="sm" className="mt-3 w-full">
                    Book This Room <ArrowRight className="h-3.5 w-3.5" />
                  </ButtonLink>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </Container>
    </Section>
  );
}
