import { Cta10 } from "@/components/cta10";
import { Faq5 } from "@/components/faq5";
import { Feature3 } from "@/components/feature3";
import { Features } from "@/components/features";
import { Footer2 } from "@/components/footer2";
import { Rule } from "@/components/grid-frame";
import { MountainsHero } from "@/components/mountains-hero";

export default function Home() {
  return (
    <main className="flex-1">
      <MountainsHero />
      <Rule />
      <Features />
      <Rule />
      <Feature3 />
      <Rule />
      <Faq5 />
      <Rule />
      <Cta10 />
      <Rule />
      <Footer2 />
    </main>
  );
}
