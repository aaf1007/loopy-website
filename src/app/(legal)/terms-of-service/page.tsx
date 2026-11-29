import type { Metadata } from "next";
import { TermsOfServiceBody } from "../_content/terms-of-service";

export const metadata: Metadata = {
  title: "Terms of Service | Loopy",
  description: "The terms for using Loopy.",
};

export default function TermsOfServicePage() {
  return (
    <article className="space-y-8">
      <h1>Terms of Service</h1>

      <TermsOfServiceBody />
    </article>
  );
}
