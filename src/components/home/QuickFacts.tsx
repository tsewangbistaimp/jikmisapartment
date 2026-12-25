import { AMENITIES } from "@/data/content";
import { useRooms, useRoomsAvailabilityBadges } from "@/hooks/useRooms";
import { formatCurrency } from "@/lib/money";
import { Container } from "@/components/ui/layout-primitives";

/** Four short facts. Rooms and prices are live; a dash means "not known". */
export function QuickFacts() {
  const { rooms } = useRooms();
  const badges = useRoomsAvailabilityBadges();
  const open = rooms.filter((r) => r.status !== "maintenance");
  const freeSoon = badges && rooms.length > 0 ? open.filter((r) => badges[r.id] === "available" || badges[r.id] === "limited").length : null;
  const prices = open.map((r) => Number(r.price)).filter((p) => p > 0);

  const facts = [
    { value: freeSoon === null ? "–" : String(freeSoon), label: "rooms to book in the next 14 days" },
    { value: prices.length ? formatCurrency(Math.min(...prices)) : "–", label: "lowest price per night" },
    { value: "3-5 min", label: "walk to Boudhanath Stupa" },
    { value: String(AMENITIES.length), label: "things included in your stay" },
  ];

  return (
    <Container className="pb-5 lg:pb-9 lg:pt-5">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        {facts.map((fact) => (
          <div key={fact.label} className="soft-card @container flex flex-col-reverse justify-end rounded-3xl p-4 sm:p-5 lg:p-6">
            <dt className="type-small mt-1 text-slate-500">{fact.label}</dt>
            <dd className="type-number whitespace-nowrap text-[length:min(34px,17.5cqw)] text-ink-900">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </Container>
  );
}
