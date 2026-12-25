import * as React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { checkEsewaPayment, recallBookingForPayment, type EsewaCheckResult } from "@/hooks/useEsewaPayment";
import { EsewaResultView } from "@/components/payment/EsewaResultView";

/** eSewa sends the guest here after paying, with a base64 "data" value in the
 *  address. That alone is NOT proof of payment: we pass it to the
 *  esewa-verify server function, which asks eSewa's status API directly. */
export default function EsewaSuccess() {
  useSEO("eSewa Payment");
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const data = params.get("data") ?? "";

  const [result, setResult] = React.useState<EsewaCheckResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [checking, setChecking] = React.useState(false);

  const check = React.useCallback(async () => {
    if (!data) {
      setError("This page was opened without payment details from eSewa.");
      return;
    }
    setChecking(true);
    setError(null);
    const { result: r, error: e } = await checkEsewaPayment({ data });
    setResult(r);
    setError(e);
    setChecking(false);
  }, [data]);

  React.useEffect(() => {
    void check();
  }, [check]);

  const lastBooking = recallBookingForPayment();

  return (
    <EsewaResultView
      result={result}
      error={error}
      checking={checking}
      onCheckAgain={check}
      onTryAgain={lastBooking ? () => navigate("/booking-success", { state: { booking: lastBooking } }) : undefined}
    />
  );
}
