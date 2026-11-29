import type { Metadata } from "next";
import { LegalAccordion } from "../_content/legal-accordion";
import { PrivacyPolicyBody } from "../_content/privacy-policy";
import { SecurityPolicyBody } from "../_content/security-policy";
import { TermsOfServiceBody } from "../_content/terms-of-service";

export const metadata: Metadata = {
  title: "Legal | Loopy",
  description: "Loopy’s privacy policy, terms of service, and security policy.",
};

export default function LegalPage() {
  return (
    <>
      <h1 className="legal-item" style={{ "--i": 0 } as React.CSSProperties}>Legal</h1>
      <div className="mt-6">
        <LegalAccordion
          items={[
            { id: "privacy-policy", title: "Privacy Policy", meta: "Effective Nov 28, 2026", href: "/privacy-policy", body: <PrivacyPolicyBody /> },
            { id: "terms-of-service", title: "Terms of Service", href: "/terms-of-service", body: <TermsOfServiceBody /> },
            { id: "security-policy", title: "Security Policy", href: "/security-policy", body: <SecurityPolicyBody /> },
          ]}
        />
      </div>
    </>
  );
}
