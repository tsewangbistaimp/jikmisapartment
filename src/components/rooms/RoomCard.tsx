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
      className="group soft-card flex flex-col rounded-3xl p-2.5"
    >
      <div className="relative h-50 w-full shrink-0 overflow-hidden rounded-2xl">
        {room.image_url ? (
          <img
            src={room.image_url}
            alt={`${room.room_type} — Room ${room.room_number}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-[260ms] group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-soft text-ink-400">
            <DoorClosed className="h-10 w-10" />
          </div>
        )}
        {unavailable ? (
          <span className="absolute left-2.5 top-2.5 flex rounded-full bg-surface p-[3px]">
            <span className="pill bg-soft text-ink-500">
              <span className="h-[7px] w-[7px] rounded-full bg-ink-400" /> Temporarily Unavailable
            </span>
          </span>
        ) : (
          badgeConfig && (
            <span className="absolute left-2.5 top-2.5 flex rounded-full bg-surface p-[3px]">
              <span className={cn("pill", badgeConfig.pill)}>
                <span className={cn("h-[7px] w-[7px] rounded-full", badgeConfig.dot)} /> {badgeConfig.label}
              </span>
            </span>
          )
        )}
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3.5">
        <p className="font-display text-base font-bold tracking-[-0.01em] text-ink-900">Room {room.room_number}</p>
        <p className="type-small mt-0.5 text-slate-500">{room.room_type}</p>
        <p className="type-small mt-0.5 flex items-center gap-1.5 text-slate-500">
          <Users className="h-4 w-4" />
          {maxGuests ? `Up to ${maxGuests} guests` : "Ask us about guest capacity"}
        </p>

        <div className="mt-3 flex items-baseline gap-1.5 self-start rounded-full bg-soft px-3.5 py-2">
          <span className="font-display text-base font-bold tracking-[-0.01em] text-ink-900">{formatCurrency(room.price)}</span>
          <span className="text-xs text-slate-500">per night</span>
        </div>
        {monthlyRate !== null && (
          <p className="type-small mt-2 text-slate-500">
            <span className="font-semibold">{formatCurrency(monthlyRate)}</span> per month for long stays
          </p>
        )}

        <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
          <ButtonLink to={`/rooms/${room.id}`} variant="outline" className="px-3" aria-label={`View details of room ${room.room_number}`}>
            View Details
          </ButtonLink>
          {unavailable ? (
            <Button className="px-3" disabled>
              Book Now
            </Button>
          ) : (
            <ButtonLink to={`/booking?room=${room.id}`} className="px-3" aria-label={`Book room ${room.room_number} now`}>
              Book Now <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          )}
        </div>
      </div>
    </motion.div>
  );
}
