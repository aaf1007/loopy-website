import type { Metadata } from "next";
import { PrivacyPolicyBody } from "../_content/privacy-policy";

export const metadata: Metadata = {
  title: "Privacy Policy | Loopy",
  description: "How the Loopy iOS app connects to your servers and handles your data.",
};

export default function PrivacyPolicyPage() {
  return (
    <article className="space-y-8">
      <header className="space-y-2">
        <h1>Privacy Policy</h1>
        <p className="font-mono text-xs">
          Effective <time dateTime="2026-11-28">November 28, 2026</time>
        </p>
      </header>

      <PrivacyPolicyBody />
    </article>
  );
}
