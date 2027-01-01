import { LegalPage, LegalSection } from "@/components/ui/legal-page";
import { CONTACT_EMAIL, pageMetadata, REPO_URL } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of Use",
  description:
    "Terms for using KinetiX: lawful use of the site, the GPL-3.0 license of its source code, and why you must check the wiring and firmware before you power it.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="2027-01-02">
      <LegalSection heading="1. Use of the site">
        <p>
          Use KinetiX lawfully. Do not try to disrupt it, overload it or get into systems behind it.
        </p>
      </LegalSection>
      <LegalSection heading="2. Open-source license">
        <p>
          The source code is at{" "}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            github.com/tanisheesh/KinetiX
          </a>{" "}
          under the GNU General Public License (GPL-3.0), unless a file says otherwise.
        </p>
      </LegalSection>
      <LegalSection heading="3. No warranty">
        <p>
          KinetiX comes &ldquo;as is&rdquo;, without any warranty. The simulator is a teaching
          model: its currents, voltages and distances are estimates. Check the wiring, battery
          polarity and firmware yourself before you power real hardware.
        </p>
      </LegalSection>
      <LegalSection heading="4. Contact">
        <p>
          Send questions to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
