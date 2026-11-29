import type { Metadata } from "next";
import { SecurityPolicyBody } from "../_content/security-policy";

export const metadata: Metadata = {
  title: "Security Policy | Loopy",
  description: "How to privately report a security issue in Loopy.",
};

export default function SecurityPolicyPage() {
  return (
    <article className="space-y-4">
      <h1>Security Policy</h1>
      <SecurityPolicyBody />
    </article>
  );
}
