import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { contactFormSchema, type ContactFormValues } from "@/lib/schemas";
import { SITE } from "@/data/content";
import { whatsappLink } from "@/lib/whatsapp";
import { fadeUp } from "@/lib/motion";
import { useSEO } from "@/hooks/useSEO";
import { Container, Section, SectionHeading } from "@/components/ui/layout-primitives";
import { Label, Input, Textarea, FieldError } from "@/components/ui/input";
import { Button, ButtonLink } from "@/components/ui/button";

export default function Contact() {
  useSEO("Contact Us", "Get in touch with Jikmis Apartment, your apartment in Boudha, Kathmandu, for reservations and inquiries.");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormValues>({ resolver: zodResolver(contactFormSchema) });

  const [opened, setOpened] = React.useState<{ how: "whatsapp" | "email"; href: string } | null>(null);

  // The website does not send messages itself. It opens WhatsApp or the
  // guest's email app with the text filled in, and the guest presses send.
  const openWith = (how: "whatsapp" | "email") =>
    handleSubmit(({ name, message }) => {
      const text = `Hello, my name is ${name}.\n\n${message}`;
      const href =
        how === "whatsapp"
          ? whatsappLink(text)
          : `mailto:${SITE.email}?subject=${encodeURIComponent("Message from the website")}&body=${encodeURIComponent(text)}`;
      setOpened({ how, href });
      if (how === "email") window.location.href = href;
      else window.open(href, "_blank", "noopener,noreferrer");
    });

  return (
    <div>
      <div className="page-hero pb-16 pt-32 text-center sm:pt-40">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-400">Get In Touch</p>
          <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Contact Us</h1>
        </Container>
      </div>

      <Section>
        <Container className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <motion.div variants={fadeUp} initial="initial" whileInView="animate" viewport={{ once: true }}>
            <SectionHeading eyebrow="Reach Out" title="We'd Love to Hear From You" description="Questions about a stay, group bookings, or anything else — send us a message or call directly." />

            <ul className="mt-8 space-y-4 text-sm text-slate-600">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-500" /> {SITE.address}
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-gold-500" /> {SITE.phone}
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-gold-500" /> {SITE.email}
              </li>
              <li className="flex items-center gap-3">
                <Clock className="h-5 w-5 shrink-0 text-gold-500" /> {SITE.openingHours}
              </li>
            </ul>

            <ButtonLink href={SITE.social.whatsapp} target="_blank" rel="noreferrer" variant="outline" size="sm" className="mt-6">
                <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
              </ButtonLink>

          </motion.div>

          <motion.form
            variants={fadeUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            onSubmit={openWith("whatsapp")}
            noValidate
            className="space-y-4 rounded-3xl border border-slate-100 p-6 shadow-lg sm:p-8"
          >
            <div>
              <Label htmlFor="name">Your name</Label>
              <Input id="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby="name-error" {...register("name")} />
              <FieldError id="name-error" message={errors.name?.message} />
            </div>
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" rows={5} aria-invalid={!!errors.message} aria-describedby="message-error" {...register("message")} />
              <FieldError id="message-error" message={errors.message?.message} />
            </div>
            <Button type="submit" className="w-full">
              <MessageCircle className="h-4 w-4" /> Send on WhatsApp
            </Button>
            <Button type="button" variant="outline" className="w-full" onClick={openWith("email")}>
              <Mail className="h-4 w-4" /> Send by email
            </Button>
            <p role="status" className="text-sm leading-relaxed text-slate-600">
              {!opened ? (
                "WhatsApp or your email app opens with your message. You press send there."
              ) : (
                <>
                  Your message is not sent yet. Press send in {opened.how === "whatsapp" ? "WhatsApp" : "your email app"}. If it did not open,{" "}
                  <a href={opened.href} target="_blank" rel="noreferrer" className="font-medium text-accent-700 underline underline-offset-2">
                    open it here
                  </a>
                  .
                </>
              )}
            </p>
          </motion.form>
        </Container>
      </Section>
    </div>
  );
}
