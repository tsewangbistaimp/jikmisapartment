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
      <div className="page-hero">
        <Container>
          <p className="type-label">Get In Touch</p>
          <h1 className="mt-2 type-h1 text-ink-900">Contact Us</h1>
        </Container>
      </div>

      <Section>
        <Container className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">
          <motion.div variants={fadeUp} initial="initial" whileInView="animate" viewport={{ once: true }}>
            <SectionHeading eyebrow="Reach Out" title="We'd Love to Hear From You" description="Questions about a stay, group bookings, or anything else — send us a message or call directly." />

            <ul className="soft-card type-body mt-6 space-y-4 rounded-3xl p-5 text-ink-900 lg:p-6">
              <li className="flex items-center gap-3.5">
                <span className="icon-circle"><MapPin /></span> {SITE.address}
              </li>
              <li className="flex items-center gap-3.5">
                <span className="icon-circle"><Phone /></span> {SITE.phone}
              </li>
              <li className="flex items-center gap-3.5">
                <span className="icon-circle"><Mail /></span> {SITE.email}
              </li>
              <li className="flex items-center gap-3.5">
                <span className="icon-circle"><Clock /></span> {SITE.openingHours}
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
            className="soft-card space-y-4 rounded-3xl p-5 lg:p-6"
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
            <p role="status" className="type-small text-slate-600">
              {!opened ? (
                "WhatsApp or your email app opens with your message. You press send there."
              ) : (
                <>
                  Your message is not sent yet. Press send in {opened.how === "whatsapp" ? "WhatsApp" : "your email app"}. If it did not open,{" "}
                  <a href={opened.href} target="_blank" rel="noreferrer" className="font-semibold text-accent-600 underline underline-offset-2">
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
