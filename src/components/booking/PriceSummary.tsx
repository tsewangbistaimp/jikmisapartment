import { AlertTriangle, Loader2, RefreshCw, TrendingDown } from "lucide-react";
import type { useBookingPrice } from "@/hooks/useBookingPrice";
import { advanceFor, formatExact } from "@/lib/money";
import { Button } from "@/components/ui/button";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 text-slate-500">
      <dt>{label}</dt>
      <dd className="text-right font-medium text-ink-900">{value}</dd>
    </div>
  );
}

/** Shows the price the server gave. It never works out a price itself. */
export function PriceSummary({ price }: { price: ReturnType<typeof useBookingPrice> }) {
  if (price.status === "error") {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl bg-red-50 px-4 py-8 text-center">
        <AlertTriangle className="h-5 w-5 text-red-600" />
        <p className="text-[15px] font-medium text-red-700">We could not load the price. You can send your request when the price is shown.</p>
        <Button type="button" size="sm" variant="outline" onClick={price.reload}>
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </Button>
      </div>
    );
  }
  const quote = price.quote;
  if (!quote) {
    return (
      <p role="status" className="flex items-center justify-center gap-2 py-8 text-[15px] text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading the price…
      </p>
    );
  }

  const longStay = quote.pricing_method === "monthly" && quote.long_term_daily_rate != null;
  return (
    <div className="soft-card rounded-3xl p-5">
      <dl className="space-y-3 text-[15px]">
        <Row label="Nights" value={String(quote.nights)} />
        {longStay && quote.monthly_rate != null && <Row label="Monthly rate" value={formatExact(quote.monthly_rate)} />}
        <Row label="Price per night" value={formatExact(longStay ? quote.long_term_daily_rate! : quote.daily_rate)} />
        <div className="flex items-center justify-between gap-4 border-t border-line pt-3 text-[17px] font-bold text-ink-900">
          <dt>Grand total</dt>
          <dd>{formatExact(quote.total_amount)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-gold-50 px-4 py-3 font-bold text-ink-900">
          <dt>50% advance to pay</dt>
          <dd>{formatExact(advanceFor(quote.total_amount))}</dd>
        </div>
      </dl>
      {longStay && (
        <p className="mt-3 flex items-start gap-2 type-small rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-700">
          <TrendingDown className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            <span className="font-semibold">Long-stay price used.</span> The price per night is the monthly rate divided by 30.
          </span>
        </p>
      )}
      <p className="type-small mt-3 text-slate-500">You pay nothing now. You pay the advance after you send the request.</p>
    </div>
  );
}
