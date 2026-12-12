import { z } from "zod";
import { normalizePhoneE164 } from "@/lib/utils";

// Mirrors the guest/date validation rules already used by the admin app's
// bookingFormSchema (jikmis-apartment/src/lib/schemas.ts) — same minimums —
// so the public site never accepts data the staff system would consider
// invalid, plus the new verification-gate rules from the
// email/phone-verification spec: a real, verifiable email is now required
// (it's how the guest verifies before booking, and how payment-instruction
// / confirmation emails reach them), and phone is validated toward E.164
// via normalizePhoneE164() rather than just "looks phone-shaped".
export const publicBookingFormSchema = z
  .object({
    // Without this in the schema, zod's resolver strips room_id from the
    // parsed values on submit (since z.object() drops keys it doesn't know
    // about) even though the guest genuinely picked a room in the UI — that
    // silently turned into a false "Please select a room" error at submit
    // time. Declaring it here keeps it in the validated output AND gives a
    // real validation error if it's ever actually empty.
    room_id: z.string().min(1, "Please select a room"),
    full_name: z.string().trim().min(2, "Please enter your full name"),
    // Required, exactly 10 digits (e.g. 98XXXXXXXX). Spaces and dashes are
    // ignored. create_public_booking() checks the same rule on the server.
    phone: z
      .string()
      .trim()
      .min(1, "Phone number is required")
      .refine((v) => /^\d{10}$/.test(v.replace(/[\s-]/g, "")), "Phone number must be exactly 10 digits")
      .refine((v) => normalizePhoneE164(v).valid, "Please enter a valid phone number"),
    // Required — this is what the guest verifies via the 6-digit email
    // code before they can submit, and where payment-instruction /
    // approval / rejection emails from Jikmis Apartment's Gmail account
    // are sent.
    email: z.string().trim().email("Please enter a valid email address"),
    nationality: z.string().trim().optional(),
    passport_number: z.string().trim().optional(),
    guest_count: z.number().int().min(1, "At least 1 guest"),
    check_in: z.string().min(1, "Check-in date is required"),
    check_out: z.string().min(1, "Check-out date is required"),
    notes: z.string().trim().optional(),
  })
  .refine((data) => new Date(data.check_out) > new Date(data.check_in), {
    message: "Check-out must be after check-in",
    path: ["check_out"],
  })
  .refine((data) => new Date(data.check_in) >= new Date(new Date().toDateString()), {
    message: "Check-in date cannot be in the past",
    path: ["check_in"],
  });

export type PublicBookingFormValues = z.infer<typeof publicBookingFormSchema>;

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().optional(),
  message: z.string().trim().min(10, "Message should be at least 10 characters"),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
