import { LegalPage, LegalSection } from "@/components/ui/legal-page";
import { CONTACT_EMAIL, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "What KinetiX does with your data: the simulator runs in your browser, there are no accounts, cookies or analytics, and hosting logs are the only records kept.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="2027-01-02">
      <LegalSection heading="1. What the site processes">
        <p>
          The simulator runs in your browser. Obstacles, firmware values and telemetry stay on your
          device and are gone when you close the tab. Exported CSV, JSON and sketch files are
          created on your device too. There are no accounts, forms or uploads.
        </p>
      </LegalSection>
      <LegalSection heading="2. Hosting and other services">
        <p>
          Vercel hosts the site and can keep request logs, such as IP address, browser and time, for
          security and reliability. Each page also calls the site&apos;s own health endpoint to show
          its status in the footer.
        </p>
        <p>
          The <a href="/api-docs">API docs</a> page loads its viewer from the jsDelivr CDN, which
          then sees your IP address and browser. No other page loads files from another company.
          There are no ads and no analytics.
        </p>
      </LegalSection>
      <LegalSection heading="3. Cookies and local storage">
        <p>The site sets no cookies and writes nothing to local storage.</p>
      </LegalSection>
      <LegalSection heading="4. Questions">
        <p>
          Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with any question or request
          about your data.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
