import { SITE } from "@/data/content";

/** A link that opens WhatsApp with the message already typed. The guest still
 *  has to press send there. */
export const whatsappLink = (message: string) => `${SITE.social.whatsapp}?text=${encodeURIComponent(message)}`;

export const changeOrCancelMessage = (bookingNumber: string) => `Hello, I want to change or cancel my booking ${bookingNumber}.`;
export const askStatusMessage = (bookingNumber: string) => `Hello, I want to check the status of my booking ${bookingNumber}.`;
export const receiptMessage = (bookingNumber: string, amount: string) =>
  `Hello, I have paid the advance for booking ${bookingNumber} (${amount}). Here is my payment screenshot.`;
