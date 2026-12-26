import Link from "next/link";
import { LegalPage } from "@/components/ui/legal-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Notice",
  description: "What personal information Discover Malolos collects, why, and how it is handled.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Notice"
      updated="December 2026"
      intro={<p>This notice explains what information this independent city guide collects and how it is used. We collect as little as we can.</p>}
      sections={[
        {
          heading: "Browsing the site",
          body: (
            <p>
              You can read every public page without an account. We do not run advertising trackers. Like any web server, our hosting provider may keep
              short-lived technical logs (such as IP address and pages requested) to keep the service secure and working.
            </p>
          ),
        },
        {
          heading: "Contact and suggestion form",
          body: (
            <p>
              When you use the <Link href="/contact" className="text-teal underline underline-offset-4">contact form</Link>, your name, email address, topic and
              message are emailed to us so we can review them and reply. The email is delivered by{" "}
              <a href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-teal underline underline-offset-4">
                Resend
              </a>
              , which handles these details for us and may keep a copy of the message. We do not sell them or share them with anyone else, and we do not add you
              to mailing lists.
            </p>
          ),
        },
        {
          heading: "Maps",
          body: (
            <p>
              Maps are drawn with map tiles from OpenStreetMap. When a map loads, your browser requests those tiles directly from OpenStreetMap&apos;s servers,
              which receive your IP address under the{" "}
              <a href="https://osmfoundation.org/wiki/Privacy_Policy" target="_blank" rel="noopener noreferrer" className="text-teal underline underline-offset-4">
                OpenStreetMap Foundation privacy policy
              </a>
              .
            </p>
          ),
        },
        {
          heading: "Editor accounts",
          body: <p>Site editors and administrators sign in to manage content. Sign-in uses secure cookies that are only needed for that purpose.</p>,
        },
        {
          heading: "Your choices",
          body: <p>You may ask us to correct or delete a message you sent. Use the contact form and tell us which message it was.</p>,
        },
      ]}
    />
  );
}
