import { motion } from "framer-motion";
import { DoorClosed, Users, ArrowRight } from "lucide-react";
import { formatCurrency } from "@/lib/money";
import { cn } from "@/lib/utils";
import { staggerItem } from "@/lib/motion";
import { maxGuestsFor } from "@/data/content";
import { useMonthlyRate } from "@/hooks/useMonthlyRate";
import type { Room } from "@/lib/database.types";
import type { AvailabilityBadge } from "@/hooks/useRooms";
import { Button, ButtonLink } from "@/components/ui/button";

const BADGE_CONFIG: Record<AvailabilityBadge, { label: string; dot: string; pill: string }> = {
  available: { label: "Available", dot: "bg-green-500", pill: "bg-green-50 text-green-700" },
  limited: { label: "Limited Availability", dot: "bg-amber-500", pill: "bg-amber-50 text-amber-700" },
  full: { label: "Fully Booked", dot: "bg-red-500", pill: "bg-red-50 text-red-700" },
};

export function RoomCard({ room, badge }: { room: Room; badge?: AvailabilityBadge }) {
  const unavailable = room.status === "maintenance";
  const maxGuests = maxGuestsFor(room.room_type);
  const monthlyRate = useMonthlyRate(room);
  const badgeConfig = badge ? BADGE_CONFIG[badge] : null;

  return (
    <motion.div
      variants={staggerItem}
      className="group flex flex-col overflow-hidden soft-card rounded-3xl transition-shadow hover:shadow-xl"
    >
      <div className="relative h-56 w-full overflow-hidden">
        {room.image_url ? (
          <img
            src={room.image_url}
            alt={`${room.room_type} — Room ${room.room_number}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-ink-50 to-ink-100 text-navy-300">
            <DoorClosed className="h-10 w-10" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/50 to-transparent" />
        <p className="absolute bottom-3 left-4 font-display text-lg font-semibold text-white drop-shadow">Room {room.room_number}</p>
        {unavailable ? (
          <span className="absolute right-3 top-3 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-slate-600">
            Temporarily Unavailable
          </span>
        ) : (
          badgeConfig && (
            <span className={cn("absolute right-3 top-3 flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", badgeConfig.pill)}>
              <span className={cn("h-1.5 w-1.5 rounded-full", badgeConfig.dot)} /> {badgeConfig.label}
            </span>
          )
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent-600">{room.room_type}</p>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
          <Users className="h-4 w-4" />
          {maxGuests ? `Up to ${maxGuests} guests` : "Ask us about guest capacity"}
        </p>

        <div className="mt-4 flex items-baseline gap-1">
          <span className="font-display text-2xl font-semibold text-ink-900">{formatCurrency(room.price)}</span>
          <span className="text-sm text-slate-500">per night</span>
        </div>
        {monthlyRate !== null && (
          <p className="mt-1 text-sm text-slate-500">
            <span className="font-semibold text-ink-800">{formatCurrency(monthlyRate)}</span> per month for long stays
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
          <ButtonLink to={`/rooms/${room.id}`} variant="outline" className="sm:flex-1 lg:flex-none xl:flex-1" aria-label={`View details of room ${room.room_number}`}>
            View Details
          </ButtonLink>
          {unavailable ? (
            <Button className="sm:flex-1 lg:flex-none xl:flex-1" disabled>
              Book Now
            </Button>
          ) : (
            <ButtonLink to={`/booking?room=${room.id}`} className="sm:flex-1 lg:flex-none xl:flex-1" aria-label={`Book room ${room.room_number} now`}>
              Book Now <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          )}
        </div>
      </div>
    </motion.div>
  );
}
