import Link from "next/link";
import Header from "@/components/Header";
import CutoutText from "@/components/CutoutText";

export default function CheckoutSuccessPage() {
  return (
    <main>
      <Header />
      <div className="px-5 sm:px-8 py-16 sm:py-24 max-w-2xl mx-auto text-center">
        <CutoutText as="h1" text="THANK YOU!" size="lg" seed="thanks" />
        <div className="tape paper-scrap -rotate-1 mt-12 px-6 sm:px-10 pt-9 pb-8">
          <p className="font-typewriter text-2xl text-ink mb-4">
            Your purchase is complete
          </p>
          <p className="leading-relaxed mb-8">
            A receipt is on the way to your email. We&apos;ll be in touch
            shortly to arrange shipping or local pickup.
          </p>
          <Link
            href="/gallery"
            className="font-marker text-lg text-ink underline decoration-magenta decoration-[3px] underline-offset-4 hover:decoration-ink"
          >
            ← Back to My Art
          </Link>
        </div>
      </div>
    </main>
  );
}
