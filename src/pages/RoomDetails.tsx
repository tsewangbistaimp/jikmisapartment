import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { DoorClosed, Users, CheckCircle2 } from "lucide-react";
import { useRoom, useRooms } from "@/hooks/useRooms";
import { useSEO } from "@/hooks/useSEO";
import type { Room } from "@/lib/database.types";
import { formatCurrency } from "@/lib/money";
import { cn } from "@/lib/utils";
import { fadeUp } from "@/lib/motion";
import { AMENITIES, ROOM_TYPE_PHOTOS, maxGuestsFor, getRoomTypeKey } from "@/data/content";
import { useMonthlyRate } from "@/hooks/useMonthlyRate";
import { staggerContainer } from "@/lib/motion";
import { Container, Section } from "@/components/ui/layout-primitives";
import { PageSpinner, EmptyState } from "@/components/ui/misc";
import { RoomCard } from "@/components/rooms/RoomCard";
import { BookingForm } from "@/components/booking/BookingForm";
import { ButtonLink } from "@/components/ui/button";

// The `rooms` table has no free-text description column — this generates a
// tasteful, honest generic description from the room_type instead of
// inventing per-room copy that doesn't exist in the database.
function describeRoom(roomType: string) {
  return `Our ${roomType} apartment blends comfort and practicality — a private, fully-equipped space with everything you need for a short stay or an extended one. Freshly cleaned and ready before every check-in.`;
}

// Surfaces extra real photos of a room's type, on top of whatever the admin
// has uploaded as the room's primary `image_url`.
function findRoomTypePhotos(roomType: string) {
  const key = getRoomTypeKey(roomType);
  return key ? ROOM_TYPE_PHOTOS[key] : [];
}

export default function RoomDetails() {
  const { id } = useParams<{ id: string }>();
  const { room, loading } = useRoom(id);
  const { rooms } = useRooms();
  const monthlyRate = useMonthlyRate(room);
  useSEO(room ? `Room ${room.room_number} — ${room.room_type}` : "Room Details", room ? describeRoom(room.room_type) : undefined);

  if (loading) return <PageSpinner />;
  if (!room) {
    return (
      <Container className="pb-10 pt-[104px] lg:pt-[132px]">
        <EmptyState title="Room not found" description="This room may no longer be listed." />
        <div className="mt-6 text-center">
          <ButtonLink to="/rooms" variant="outline">Back to Rooms</ButtonLink>
        </div>
      </Container>
    );
  }

  // Rooms a guest can really book, the same kind of room first.
  const typeKey = getRoomTypeKey(room.room_type);
  const sameType = (r: Room) => (getRoomTypeKey(r.room_type) === typeKey ? 0 : 1);
  const related = rooms
    .filter((r) => r.id !== room.id && r.status !== "maintenance")
    .sort((a, b) => sameType(a) - sameType(b))
    .slice(0, 3);
  const typePhotos = findRoomTypePhotos(room.room_type);
  const maxGuests = maxGuestsFor(room.room_type);

  return (
    <div>
      {/* On phones the photo starts behind the round corners of the header. */}
      <div className="mx-auto max-w-[1264px] pt-11 lg:px-8 lg:pt-[108px]">
        <div className="relative h-[45vh] min-h-80 w-full overflow-hidden bg-navy-900 lg:h-[420px] lg:rounded-4xl">
          {room.image_url ? (
            <img src={room.image_url} alt={`${room.room_type} — Room ${room.room_number}`} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-navy-400">
              <DoorClosed className="h-16 w-16" />
            </div>
          )}
          <div className="absolute inset-0 bg-linear-to-t from-navy-950/85 via-navy-950/35 to-transparent" />
          <Container className="absolute inset-x-0 bottom-5 text-white lg:bottom-8">
            <p className="text-[13px] font-semibold text-white">{room.room_type}</p>
            <h1 className="type-h1 mt-1">Room {room.room_number}</h1>
          </Container>
        </div>
      </div>

      <Section>
        <Container className="grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
          <motion.div variants={fadeUp} initial="initial" animate="animate">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="fact-tile soft-card flex flex-col-reverse justify-between">
                <p className="text-[15px] font-bold leading-snug text-ink-900">{formatCurrency(room.price)}</p>
                <p className="type-small text-slate-500">per night</p>
              </div>
              <div className="fact-tile soft-card">
                <p className="flex h-full flex-col justify-between gap-1 text-[15px] font-bold leading-snug text-ink-900">
                  <Users className="h-5 w-5 text-slate-500" strokeWidth={1.75} />
                  {maxGuests ? `Up to ${maxGuests} guests` : "Ask us about guest capacity"}
                </p>
              </div>
              {monthlyRate !== null && (
                <p className="fact-tile soft-card col-span-2 sm:col-span-1">
                  <span className="type-small block text-slate-500">Monthly rate for long stays: </span>
                  <span className="block text-[15px] font-bold leading-snug text-ink-900">{formatCurrency(monthlyRate)}</span>
                </p>
              )}
            </div>

            <p className="type-body mt-6 max-w-[700px] text-slate-600">{describeRoom(room.room_type)}</p>

            <div className="soft-card mt-6 rounded-3xl p-5 lg:p-6">
              <p className="type-card text-ink-900">What's Included</p>
              <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3">
                {AMENITIES.slice(0, 9).map((a) => (
                  <div key={a.label} className="flex items-start gap-2.5 text-[15px] leading-snug text-ink-900">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-accent-600" /> {a.label}
                  </div>
                ))}
              </div>
            </div>

            {typePhotos.length > 0 && (
              <>
                <p className="type-card mt-8 text-ink-900">More Photos of This Room Type</p>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {typePhotos.map((photo) => (
                    <div key={photo.url} className="aspect-square overflow-hidden rounded-2xl">
                      <img src={photo.url} alt={photo.caption} loading="lazy" className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              </>
            )}
          </motion.div>

          <motion.div variants={fadeUp} initial="initial" animate="animate">
            <div className={cn("booking-look rounded-3xl p-5 dark:border dark:border-line", room.status === "maintenance" && "opacity-60")}>
              <p className="type-label mb-4">Reserve This Room</p>
              {room.status === "maintenance" ? (
                <EmptyState title="Currently unavailable" description="This room is temporarily out of service. Please choose another room." />
              ) : (
                <BookingForm initialRoomId={room.id} />
              )}
            </div>
          </motion.div>
        </Container>
      </Section>

      {related.length > 0 && (
        <Section>
          <Container>
            <h2 className="type-h2 mb-6 text-ink-900 lg:mb-8">You may also like</h2>
            <motion.div
              variants={staggerContainer(50)}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
            >
              {related.map((r) => (
                <RoomCard key={r.id} room={r} />
              ))}
            </motion.div>
          </Container>
        </Section>
      )}
    </div>
  );
}
