import * as React from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { getRoomTypeKey, type RoomTypeKey } from "@/data/content";
import { useRooms, useRoomsAvailabilityBadges } from "@/hooks/useRooms";
import { useSEO } from "@/hooks/useSEO";
import { Container, Section } from "@/components/ui/layout-primitives";
import { RoomCard } from "@/components/rooms/RoomCard";
import { RoomCardSkeleton, EmptyState } from "@/components/ui/misc";
import { FilterButton } from "@/components/ui/filter-button";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { staggerContainer } from "@/lib/motion";

const TYPES: { key: RoomTypeKey | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "single", label: "Single" },
  { key: "double", label: "Double" },
  { key: "family", label: "Family" },
];

export default function Rooms() {
  useSEO("Rooms & Rates", "Browse Jikmis Apartment's fully-equipped serviced apartments in Boudha, Kathmandu, with live pricing and availability.");
  const { rooms, loading, error, reload } = useRooms();
  const badges = useRoomsAvailabilityBadges();
  const [search, setSearch] = React.useState("");
  const [type, setType] = React.useState<RoomTypeKey | "all">("all");

  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const shown = rooms.filter((room) => {
    const text = `room ${room.room_number} ${room.room_type}`.toLowerCase();
    return (type === "all" || getRoomTypeKey(room.room_type) === type) && words.every((w) => text.includes(w));
  });

  return (
    <div>
      <div className="page-hero">
        <Container>
          <p className="type-label">Our Rooms</p>
          <h1 className="mt-2 type-h1 text-ink-900">Find Your Perfect Stay</h1>
          <p className="type-body mt-3 max-w-[700px] text-slate-500">
            Every apartment is fully equipped, freshly cleaned, and ready for you — book directly for the best available rate.
          </p>
        </Container>
      </div>

      <Section>
        <Container>
          {rooms.length > 0 && (
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative sm:w-80">
                <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <Input
                  type="search"
                  aria-label="Search rooms"
                  placeholder="Room number or type"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="rounded-full pl-13"
                />
              </div>
              <div role="group" aria-label="Room type" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-1">
                {TYPES.filter((t) => t.key === "all" || rooms.some((r) => getRoomTypeKey(r.room_type) === t.key)).map((t) => (
                  <FilterButton key={t.key} active={type === t.key} onClick={() => setType(t.key)}>
                    {t.label}
                  </FilterButton>
                ))}
              </div>
              <p role="status" className="sr-only">
                {shown.length} rooms shown
              </p>
            </div>
          )}
          {loading ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <RoomCardSkeleton key={i} />
              ))}
            </div>
          ) : error && rooms.length === 0 ? (
            <div role="alert" className="space-y-2 text-center">
              <EmptyState title="We could not load the rooms" description="Please check your internet connection." />
              <Button variant="outline" onClick={reload}>
                Try again
              </Button>
            </div>
          ) : rooms.length === 0 ? (
            <EmptyState title="No rooms available right now" description="Please check back soon or contact us directly." />
          ) : shown.length === 0 ? (
            <div className="space-y-2 text-center">
              <EmptyState title="No room matches" description="Try another word or room type." />
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setType("all");
                }}
              >
                Show all rooms
              </Button>
            </div>
          ) : (
            <motion.div
              variants={staggerContainer(50)}
              initial="initial"
              animate="animate"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
            >
              {shown.map((room) => (
                <RoomCard key={room.id} room={room} badge={badges?.[room.id]} />
              ))}
            </motion.div>
          )}
        </Container>
      </Section>
    </div>
  );
}
