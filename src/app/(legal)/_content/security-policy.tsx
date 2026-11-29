import { site } from "@/lib/site";

export function SecurityPolicyBody() {
  return (
    <>
    <p>
      If you find a security issue in Loopy, please report it privately by
      emailing <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
    </p>
    <p>
      Include the affected Loopy version and a brief description of the issue.
      Leave out passwords, pairing credentials, and other secrets.
    </p>
    </>
  );
}
