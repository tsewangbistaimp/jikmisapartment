import * as React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, MessageCircle, Send, Tag, User } from "lucide-react";
import { publicBookingFormSchema, type PublicBookingFormValues } from "@/lib/schemas";
import { normalizePhoneE164, cn } from "@/lib/utils";
import { formatDate, todayInNepal } from "@/lib/dates";
import { advanceFor, formatCurrency, formatExact } from "@/lib/money";
import { stayConflicts } from "@/lib/stay-ranges";
import { hasUnconfirmedRequest, sendBooking, type SendResult } from "@/lib/send-booking";
import { REFUND_RULE, SITE, maxGuestsFor } from "@/data/content";
import { useRooms, useDateRangeAvailability } from "@/hooks/useRooms";
import { useRoomCalendar } from "@/hooks/useRoomCalendar";
import { useBookingPrice } from "@/hooks/useBookingPrice";
import { useEmailVerification } from "@/hooks/useEmailVerification";
import { useGoogleGuest } from "@/hooks/useGoogleGuest";
import { Label, Input, Textarea, Select, FieldError } from "@/components/ui/input";
import { Button, ButtonLink } from "@/components/ui/button";
import { AvailabilityCalendar } from "@/components/booking/AvailabilityCalendar";
import { EmailVerificationField } from "@/components/booking/EmailVerificationField";
import { GuestStepper } from "@/components/booking/GuestStepper";
import { PriceSummary } from "@/components/booking/PriceSummary";

const STEPS = ["Dates", "Price", "Details", "Send"] as const;
const STEP_ICONS = [CalendarDays, Tag, User, Send];
const DETAILS = 3;
const SEND = 4;

// Going to Google and back reloads the page, so the room, dates and details
// the guest already entered are saved here just before and restored right
// after. sessionStorage only (this tab, cleared when it closes); the
// passport/ID number is deliberately not saved.
const BOOKING_DRAFT_KEY = "jikmis-booking-draft";

const UNCONFIRMED_TEXT =
  "We could not confirm that your request was received. Please check your email before trying again, or ask us on WhatsApp.";

/** The step is kept in the browser history, so the phone's Back button goes
 *  one step back instead of leaving the page. `pushed` is true when the
 *  history entry before this one is the step before it. */
interface StepState {
  bookingStep?: number;
  pushed?: boolean;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.8z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.8.14-1.57.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4.01-3.1z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.6 4.59 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4.01 3.1C6.23 6.88 8.88 4.77 12 4.77z" />
    </svg>
  );
}

function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-slate-500">{label}</dt>
      <dd className="min-w-0 break-words text-right font-medium text-ink-800">{children}</dd>
    </div>
  );
}

export function BookingForm({ initialRoomId }: { initialRoomId?: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { rooms, loading: roomsLoading, error: roomsError, reload: reloadRooms } = useRooms();

  // After "Continue" found a mistake, messages update while the guest types.
  const [detailsTried, setDetailsTried] = React.useState(false);
  const {
    register,
    watch,
    setValue,
    getValues,
    reset,
    trigger,
    control,
    formState: { errors },
  } = useForm<PublicBookingFormValues>({
    resolver: zodResolver(publicBookingFormSchema) as never,
    mode: detailsTried ? "onChange" : "onTouched",
    defaultValues: {
      room_id: initialRoomId ?? "",
      guest_count: 1,
      check_in: "",
      check_out: "",
      full_name: "",
      phone: "",
      email: "",
      nationality: "",
      passport_number: "",
      notes: "",
    },
  });

  const values = watch();
  const { room_id: roomId, check_in: checkIn, check_out: checkOut, guest_count: guestCount, email } = values;
  const selectedRoom = rooms.find((r) => r.id === roomId);
  const maxGuests = selectedRoom ? maxGuestsFor(selectedRoom.room_type) : undefined;

  const calendar = useRoomCalendar(roomId || undefined);
  const price = useBookingPrice(roomId, checkIn, checkOut);
  const availability = useDateRangeAvailability(roomId, checkIn, checkOut);
  const emailVerification = useEmailVerification(email);
  const google = useGoogleGuest();
  const googleGuest = google.guest;
  // Email is verified either by Google (checked again on the server) or by
  // the 6-digit code.
  const emailReady = !!googleGuest || emailVerification.verified;

  const datesSelected = !!checkIn && !!checkOut;
  // Booked by someone else after this guest chose the dates.
  const datesTaken = datesSelected && (availability.status === "booked" || stayConflicts(checkIn, checkOut, calendar.ranges));
  const datesReady = !!roomId && datesSelected && checkIn >= todayInNepal() && !datesTaken;
  const detailsReady = emailReady && publicBookingFormSchema.safeParse(values).success;

  // ---- steps ----
  const stepState = (location.state ?? {}) as StepState;
  const furthest = !datesReady ? 1 : !detailsReady ? DETAILS : SEND;
  const [sending, setSending] = React.useState(false);
  const [locked, setLocked] = React.useState(false);
  // While a request is on its way or not confirmed, stay on the last step.
  const step = sending || locked ? SEND : Math.min(Math.max(stepState.bookingStep ?? 1, 1), furthest);
  const [stepError, setStepError] = React.useState<string | null>(null);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const shownStep = React.useRef(step);

  const goTo = React.useCallback(
    (bookingStep: number, how: "push" | "replace") => {
      const state: StepState = { bookingStep, pushed: how === "push" };
      navigate({ pathname: location.pathname, search: location.search }, { state, replace: how === "replace" });
    },
    [navigate, location.pathname, location.search]
  );

  function goBack() {
    if (stepState.pushed && stepState.bookingStep === step) navigate(-1);
    else goTo(step - 1, "replace");
  }

  // The history can ask for a step that is not possible any more (the page was
  // refreshed, or the dates were taken). Forget it, or the form would jump
  // ahead by itself as soon as new dates are chosen.
  React.useEffect(() => {
    if (!sending && !locked && (stepState.bookingStep ?? 1) > step) goTo(step, "replace");
  }, [sending, locked, stepState.bookingStep, step, goTo]);

  React.useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    setStepError(null);
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.closest("form")?.scrollIntoView({ block: "start" });
  }, [step]);

  // Ask for the price and the free dates again on the last step, in case
  // something changed while the guest was typing.
  const reloadPrice = price.reload;
  const reloadAvailability = availability.reload;
  React.useEffect(() => {
    if (step !== SEND) return;
    reloadPrice();
    reloadAvailability();
  }, [step, reloadPrice, reloadAvailability]);

  // ---- Google sign-in ----
  // Restore what the guest typed before going to Google.
  React.useEffect(() => {
    const saved = sessionStorage.getItem(BOOKING_DRAFT_KEY);
    if (!saved) return;
    sessionStorage.removeItem(BOOKING_DRAFT_KEY);
    try {
      reset({ ...getValues(), ...(JSON.parse(saved) as Partial<PublicBookingFormValues>) });
      goTo(DETAILS, "replace");
    } catch {
      // ignore a broken draft
    }
  }, [reset, getValues, goTo]);

  // Fill in name and email from Google.
  React.useEffect(() => {
    if (!googleGuest) return;
    setValue("email", googleGuest.email, { shouldValidate: true });
    if (googleGuest.fullName && !getValues("full_name")) {
      setValue("full_name", googleGuest.fullName, { shouldValidate: true });
    }
  }, [googleGuest, setValue, getValues]);

  async function handleGoogleSignIn() {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passport_number, ...draft } = getValues();
    sessionStorage.setItem(BOOKING_DRAFT_KEY, JSON.stringify(draft));
    const ok = await google.signIn();
    if (!ok) sessionStorage.removeItem(BOOKING_DRAFT_KEY);
  }

  async function handleGoogleSignOut() {
    await google.signOut();
    setValue("email", "");
    emailVerification.reset();
  }

  // ---- room and guests ----
  // The booked days belong to one room, so another room starts without dates.
  function handleRoomChange(newRoomId: string) {
    setValue("room_id", newRoomId, { shouldValidate: true });
    setValue("check_in", "");
    setValue("check_out", "");
    const room = rooms.find((r) => r.id === newRoomId);
    const max = room && maxGuestsFor(room.room_type);
    if (max && getValues("guest_count") > max) setValue("guest_count", max);
  }

  // ---- sending ----
  const sendingRef = React.useRef(false); // set at once, so a double tap can't send twice
  const [sendError, setSendError] = React.useState<string | null>(null);
  // A request from before this page was opened or refreshed had no clear answer.
  const [unsureBefore] = React.useState(hasUnconfirmedRequest);
  const [checkedEmail, setCheckedEmail] = React.useState(false);
  const mounted = React.useRef(true);
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  function showResult(result: SendResult) {
    if (!mounted.current) return;
    if (result.kind === "sent") {
      navigate("/booking-success", { state: { booking: result.booking } });
      return;
    }
    if (result.kind === "unconfirmed") {
      setLocked(true);
      // The answer may still come. Then we know what happened after all.
      void result.late?.then((late) => {
        if (late.kind !== "unconfirmed") showResult(late);
      });
      return;
    }
    setLocked(false);
    sendingRef.current = false;
    setSendError(result.message);
    if (result.reason === "dates") {
      availability.reload();
      calendar.reload();
      goTo(1, "replace");
    } else if (result.reason === "email") {
      emailVerification.reset();
      goTo(DETAILS, "replace");
    }
  }

  async function send() {
    if (sendingRef.current || locked) return;
    sendingRef.current = true;
    setSending(true);
    setSendError(null);
    const v = getValues();
    const result = await sendBooking({
      p_room_id: v.room_id,
      p_check_in: v.check_in,
      p_check_out: v.check_out,
      p_guest_count: v.guest_count,
      p_full_name: v.full_name,
      p_phone: normalizePhoneE164(v.phone).value,
      p_nationality: v.nationality || null,
      p_passport_number: v.passport_number || null,
      p_notes: v.notes || null,
      // For a Google guest the server ignores these two and uses the
      // verified email from Google instead.
      p_email: googleGuest ? googleGuest.email : v.email,
      p_verification_token: googleGuest ? null : emailVerification.verificationToken,
    });
    if (mounted.current) setSending(false);
    showResult(result);
  }

  // Everything the guest must have seen is on screen: the price from the
  // server, and a check that the dates are still free.
  const canSend = price.status === "ready" && availability.status === "free" && !datesTaken && (!unsureBefore || checkedEmail);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStepError(null);
    if (step === 1) {
      if (!roomId) return setStepError("Please choose a room.");
      if (!datesSelected) return setStepError("Please choose your check-in and check-out days.");
      if (datesTaken) return setStepError("These dates are already booked. Please choose other dates.");
      if (calendar.status !== "ready") return setStepError("Please wait until the booked days are loaded.");
      if (availability.status === "error") {
        availability.reload();
        return setStepError("We could not check these dates. Please try again.");
      }
      if (availability.status !== "free") return setStepError("We are still checking your dates. Please try again in a moment.");
      setSendError(null);
      goTo(2, "push");
    } else if (step === 2) {
      if (price.status === "ready") goTo(DETAILS, "push");
    } else if (step === DETAILS) {
      setDetailsTried(true);
      const ok = await trigger(["full_name", "phone", "email"], { shouldFocus: true });
      if (!ok) return;
      if (!emailReady) return setStepError("Please verify your email first, with Google or with the 6-digit code.");
      setSendError(null);
      goTo(SEND, "push");
    } else if (canSend) {
      await send();
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="scroll-mt-28 space-y-6">
      <ol aria-label="Booking steps" className="grid grid-cols-4 gap-2 sm:gap-2.5">
        {STEPS.map((name, i) => {
          const n = i + 1;
          const Icon = STEP_ICONS[i];
          return (
            <li
              key={name}
              aria-current={n === step ? "step" : undefined}
              className={cn(
                "flex h-21 flex-col items-center justify-center gap-1.5 rounded-2xl transition-colors duration-[260ms]",
                n === step ? "bg-ink-900 text-surface" : "bg-surface text-ink-900"
              )}
            >
              {n < step ? (
                <CheckCircle2 className="h-6 w-6 text-green-500" strokeWidth={1.75} aria-hidden />
              ) : (
                <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden />
              )}
              <span className="text-[13px] font-semibold">
                {name}
                {n < step && <span className="sr-only">(done)</span>}
              </span>
            </li>
          );
        })}
      </ol>

      <h2 ref={headingRef} tabIndex={-1} className="font-display text-[28px] font-semibold leading-tight tracking-[-0.02em] text-ink-900 outline-none">
        <span className="sr-only">
          Step {step} of {STEPS.length}:{" "}
        </span>
        {step === 1 ? "Choose your dates" : step === 2 ? "Check the price" : step === DETAILS ? "Your details" : "Check and send"}
      </h2>

      {sendError && (
        <p role="alert" className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3.5 text-[15px] font-medium text-red-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {sendError}
        </p>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <div>
            <Label htmlFor="room_id">Room</Label>
            <Controller
              control={control}
              name="room_id"
              render={({ field }) => (
                <Select
                  id="room_id"
                  name={field.name}
                  ref={field.ref}
                  value={field.value}
                  onBlur={field.onBlur}
                  onChange={(e) => handleRoomChange(e.target.value)}
                  disabled={roomsLoading}
                >
                  <option value="">{roomsLoading ? "Loading rooms…" : "Select a room"}</option>
                  {rooms
                    .filter((r) => r.status !== "maintenance")
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        Room {r.room_number} — {r.room_type} ({formatCurrency(r.price)}/night)
                      </option>
                    ))}
                </Select>
              )}
            />
            {roomsError && (
              <p role="alert" className="mt-2 flex flex-wrap items-center gap-2 text-[13px] font-medium text-red-600">
                {roomsError}
                <button type="button" onClick={reloadRooms} className="underline underline-offset-2">
                  Try again
                </button>
              </p>
            )}
          </div>

          <div className="soft-card rounded-3xl p-3 sm:p-5">
            {!roomId ? (
              <p className="type-body py-6 text-center text-slate-500">Choose a room to see its free days.</p>
            ) : (
              <AvailabilityCalendar
                key={roomId}
                calendar={calendar}
                roomStatus={selectedRoom?.status}
                checkIn={checkIn}
                checkOut={checkOut}
                onChange={(ci, co) => {
                  setStepError(null);
                  setSendError(null);
                  setValue("check_in", ci);
                  setValue("check_out", co);
                }}
              />
            )}
          </div>

          {datesSelected && (
            <p
              role="status"
              className={cn(
                "flex items-center gap-2 rounded-2xl px-4 py-3.5 text-[15px] font-medium",
                datesTaken || availability.status === "error"
                  ? "bg-red-50 text-red-700"
                  : availability.status === "free"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-surface text-slate-600"
              )}
            >
              {datesTaken ? (
                <>
                  <AlertTriangle className="h-4 w-4 shrink-0" /> This room is already booked on these dates. Please choose other dates.
                </>
              ) : availability.status === "error" ? (
                <>
                  <AlertTriangle className="h-4 w-4 shrink-0" /> We could not check these dates.
                  <button type="button" onClick={availability.reload} className="font-medium underline underline-offset-2">
                    Try again
                  </button>
                </>
              ) : availability.status === "free" ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" /> The room is free on these dates.
                </>
              ) : (
                "Checking your dates…"
              )}
            </p>
          )}

          <div>
            <p className="type-small mb-1.5 font-semibold text-ink-900">Guests{maxGuests ? ` (up to ${maxGuests})` : ""}</p>
            <GuestStepper value={guestCount} max={maxGuests} onChange={(n) => setValue("guest_count", n)} />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <p className="type-body text-slate-600">
            Room {selectedRoom?.room_number} · {selectedRoom?.room_type}
            <br />
            {formatDate(checkIn)} → {formatDate(checkOut)}
          </p>
          <PriceSummary price={price} />
        </div>
      )}

      {step === DETAILS && (
        <div>
          {googleGuest ? (
            <div className="mb-4 flex items-center gap-3 soft-card rounded-2xl px-4 py-3">
              {googleGuest.avatarUrl ? (
                <img src={googleGuest.avatarUrl} alt="" referrerPolicy="no-referrer" className="h-8 w-8 rounded-full" />
              ) : (
                <GoogleIcon />
              )}
              <p className="min-w-0 flex-1 text-[15px] text-slate-500">
                Signed in with Google as <span className="break-all font-medium text-ink-800">{googleGuest.email}</span>
              </p>
              <Button type="button" variant="ghost" size="sm" onClick={handleGoogleSignOut}>
                Not you?
              </Button>
            </div>
          ) : (
            <div className="mb-4 space-y-1.5">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleGoogleSignIn}
                disabled={google.loading}
              >
                <GoogleIcon /> Continue with Google
              </Button>
              {google.error ? (
                <p className="flex items-center gap-1.5 text-[13px] text-red-500">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {google.error}
                </p>
              ) : (
                <p className="text-center text-[13px] text-slate-500">Fills in your name and verified email. Or enter your details below.</p>
              )}
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input id="full_name" autoComplete="name" placeholder="As it appears on your ID" aria-required aria-invalid={!!errors.full_name} aria-describedby="full_name-error" {...register("full_name")} />
              <FieldError id="full_name-error" message={errors.full_name?.message} />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" type="tel" autoComplete="tel-national" inputMode="numeric" maxLength={10} placeholder="98XXXXXXXX" aria-required aria-invalid={!!errors.phone} aria-describedby="phone-error" {...register("phone")} />
              <FieldError id="phone-error" message={errors.phone?.message} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                readOnly={!!googleGuest}
                className={googleGuest ? "bg-slate-50 text-slate-500" : undefined}
                aria-required
                aria-invalid={!!errors.email}
                aria-describedby="email-error"
                {...register("email")}
              />
              <FieldError id="email-error" message={errors.email?.message} />
              {googleGuest ? (
                <p className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-emerald-600">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Email verified by Google
                </p>
              ) : (
                <EmailVerificationField email={email ?? ""} disabled={!publicBookingFormSchema.shape.email.safeParse(email).success} verification={emailVerification} />
              )}
            </div>
            <div>
              <Label htmlFor="nationality">Nationality (optional)</Label>
              <Input id="nationality" {...register("nationality")} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="passport_number">Passport / ID Number (optional)</Label>
              <Input id="passport_number" {...register("passport_number")} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="notes">Special Requests (optional)</Label>
              <Textarea id="notes" rows={3} placeholder="Late check-in, extra bed, etc." {...register("notes")} />
            </div>
          </div>
        </div>
      )}

      {step === SEND && (
        <div className="space-y-4">
          <dl className="soft-card space-y-3 rounded-3xl p-5 text-[15px]">
            <SummaryRow label="Room">
              Room {selectedRoom?.room_number} · {selectedRoom?.room_type}
            </SummaryRow>
            <SummaryRow label="Dates">
              {formatDate(checkIn)} → {formatDate(checkOut)}
            </SummaryRow>
            <SummaryRow label="Guests">{guestCount}</SummaryRow>
            <SummaryRow label="Name">{values.full_name}</SummaryRow>
            <SummaryRow label="Phone">{values.phone}</SummaryRow>
            <SummaryRow label="Email">{email}</SummaryRow>
          </dl>
          <PriceSummary price={price} />
          {availability.status === "error" && (
            <p role="alert" className="flex flex-wrap items-center gap-2 text-[15px] font-medium text-red-600">
              We could not check that the dates are still free.
              <button type="button" onClick={availability.reload} className="underline underline-offset-2">
                Try again
              </button>
            </p>
          )}
          <p className="type-body text-slate-600">
            This is a request. We confirm it after your {price.quote ? `advance payment of ${formatExact(advanceFor(price.quote.total_amount))}` : "advance payment"}.
            To change or cancel later, write to us on WhatsApp.
          </p>
          <p className="type-body text-slate-600">
            {REFUND_RULE.early} {REFUND_RULE.late}
          </p>

          {(locked || unsureBefore) && (
            <div role="alert" className="space-y-3 rounded-2xl bg-amber-50 p-4 text-[15px] text-amber-700">
              <p className="font-medium">{UNCONFIRMED_TEXT}</p>
              <ButtonLink href={SITE.social.whatsapp} target="_blank" rel="noreferrer" variant="outline" size="sm">
                <MessageCircle className="h-4 w-4" /> Ask us on WhatsApp
              </ButtonLink>
              {!locked && (
                <label className="flex items-start gap-2">
                  <input type="checkbox" checked={checkedEmail} onChange={(e) => setCheckedEmail(e.target.checked)} className="mt-0.5 h-4 w-4 accent-accent-600" />
                  I checked my email and no request arrived.
                </label>
              )}
            </div>
          )}

          <p className="type-small text-slate-600">
            By sending this request you agree to our{" "}
            <Link to="/terms" target="_blank" className="font-semibold text-accent-600 underline underline-offset-2">
              Terms
            </Link>{" "}
            and{" "}
            <Link to="/privacy" target="_blank" className="font-semibold text-accent-600 underline underline-offset-2">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      )}

      <FieldError message={stepError ?? undefined} />

      <div className="flex gap-3">
        {step > 1 && (
          <Button type="button" variant="outline" size="lg" className="h-15 px-5 text-lg" onClick={goBack} disabled={sending || locked}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        )}
        {step < SEND ? (
          <Button type="submit" variant="navy" size="lg" className="h-15 flex-1 px-5 text-lg" disabled={step === 2 && price.status !== "ready"}>
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button type="submit" variant="navy" size="lg" className="h-15 flex-1 px-5 text-lg" loading={sending} disabled={locked || !canSend}>
            {sending ? "Sending…" : locked ? "Not confirmed" : "Send request"}
          </Button>
        )}
      </div>
    </form>
  );
}
