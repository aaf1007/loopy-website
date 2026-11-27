import { Cta10 } from "@/components/cta10";
import { DitherGradient } from "@/components/ui/dither-gradient";
import { Faq5 } from "@/components/faq5";
import { Feature3 } from "@/components/feature3";
import { Features } from "@/components/features";
import { Footer2 } from "@/components/footer2";
import { Hero206 } from "@/components/hero206";
import { Navbar1 } from "@/components/navbar1";

export default function Home() {
  return (
    <main className="flex-1">
      <div className="relative bg-linear-to-b from-sky via-sky-soft via-60% to-background">
        <DitherGradient
          angle={90}
          colorFrom="#9fd8fb"
          colorMid="#d4eeff"
          colorTo="#fffdf8"
          intensity={0.3}
          className="mask-[linear-gradient(to_bottom,black_55%,transparent_90%)] dark:hidden"
        />
        <DitherGradient
          angle={90}
          colorFrom="#262626"
          colorMid="#141414"
          colorTo="#0a0a0a"
          intensity={0.3}
          className="hidden mask-[linear-gradient(to_bottom,black_55%,transparent_90%)] dark:block"
        />
        <div className="relative">
          <Navbar1 />
          <Hero206 />
        </div>
      </div>
      <Features />
      <Feature3 />
      <Faq5 />
      <Cta10 />
      <Footer2 />
    </main>
  );
}
