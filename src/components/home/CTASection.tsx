import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/layout-primitives";
import { ButtonLink } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="py-5 lg:py-9">
      <Container>
        <div className="rounded-4xl bg-linear-to-br from-gold-500 to-gold-600 px-6 py-10 text-white lg:p-14">
          <h2 className="type-h2">Ready for Your Stay?</h2>
          <p className="type-body mt-3 max-w-md">Send a request. We confirm it after your advance payment. Book with us directly for the best rate.</p>
          <ButtonLink to="/rooms" size="lg" className="mt-7 w-full bg-white text-[#ae3a33] hover:bg-white/90 focus-visible:ring-white focus-visible:ring-offset-gold-600 sm:w-auto">
              Check Availability <ArrowRight className="h-4 w-4" />
            </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
