import { site } from "@/lib/site";
import Link from "next/link";

export function TermsOfServiceBody() {
  return (
    <>
    <section>
      <h2>Using Loopy</h2>
      <p>
        By using Loopy, you agree to these terms. Use Loopy lawfully and only
        connect to servers you own or have permission to use. You are responsible
        for securing your server and reviewing the actions your agents take.
      </p>
    </section>

    <section>
      <h2>AI coding agents</h2>
      <p>
        You use AI coding agents through your own provider accounts. Follow each
        provider’s terms and check agent output before relying on it.
      </p>
    </section>

    <section>
      <h2>License and privacy</h2>
      <p>
        Loopy is open source under the <a href={site.license}>MIT license</a>,
        which provides the software as is. The{" "}
        <Link href="/privacy-policy">Privacy Policy</Link> explains how the iOS
        app handles data.
      </p>
    </section>
    </>
  );
}
