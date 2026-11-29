import { site } from "@/lib/site";

export function PrivacyPolicyBody() {
  return (
    <>
    <section>
      <h2>What Loopy is</h2>
      <p>
        Loopy lets you control AI coding agents such as Claude Code and Codex that
        run on your own computer or server. The iOS app works as a remote control
        for the Loopy server you run yourself.
      </p>
    </section>

    <section>
      <h2>What we collect</h2>
      <p>
        We collect no user data from the app. Loopy currently has no user accounts
        and uses no analytics, advertising, tracking, or third-party analytics or
        advertising SDKs. We do not receive, store, sell, or share user data from
        the app.
      </p>
    </section>

    <section>
      <h2>How data flows</h2>
      <p>
        The app connects only to Loopy servers you pair it with using a QR code
        or pairing link. Conversations, code, files, terminal output, and images
        travel directly between your device and your own server. We cannot see
        this traffic.
      </p>
      <p>
        AI coding agents run on your server under your own accounts with providers
        such as Anthropic and OpenAI. Each provider’s privacy policy governs what
        your agents send to that provider.
      </p>
    </section>

    <section>
      <h2>What stays on your device</h2>
      <p>
        Loopy stores app preferences on your device and keeps server pairing
        credentials in the iOS Keychain. Deleting the app removes its preferences.
        iOS can keep Keychain entries after app deletion. To remove a server’s
        pairing credentials, remove the paired server in Loopy’s Settings.
      </p>
    </section>

    <section>
      <h2>Device permissions</h2>
      <p>These permissions are optional. Loopy asks only when you use the feature.</p>
      <ul className="list-disc space-y-2 ps-5 [&_strong]:text-navy">
        <li>
          <strong>Camera.</strong> Loopy uses the camera only to scan pairing QR
          codes. It does not store or send camera images.
        </li>
        <li>
          <strong>Microphone.</strong> Loopy uses the microphone for voice input.
          It sends audio only to your paired Loopy server for transcription.
        </li>
        <li>
          <strong>Photo library (add only).</strong> Loopy uses this permission
          to save images you choose to save.
        </li>
        <li>
          <strong>Local network.</strong> Loopy uses this permission to reach
          servers on your local network or VPN, such as Tailscale.
        </li>
      </ul>
    </section>

    <section>
      <h2>Children</h2>
      <p>
        Loopy is not directed at children under 13. We do not knowingly collect
        any information from them.
      </p>
    </section>

    <section>
      <h2>Changes</h2>
      <p>
        If Loopy adds accounts, cloud sync, or push notifications, we will update
        this policy and its effective date.
      </p>
    </section>

    <section>
      <h2>Contact</h2>
      <p>
        For privacy questions, email{" "}
        <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
      </p>
    </section>
    </>
  );
}
