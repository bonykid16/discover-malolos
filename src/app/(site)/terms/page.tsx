import Link from "next/link";
import { LegalPage } from "@/components/ui/legal-page";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of Use",
  description: "Terms for using the Discover Malolos city guide.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      updated="December 2026"
      intro={<p>By using this website you agree to these terms. They are written to be short and plain.</p>}
      sections={[
        { heading: "Independent guide", body: <p>{site.transparency}</p> },
        {
          heading: "Accuracy of information",
          body: (
            <p>
              We work to keep information accurate, but opening hours, fees, event dates and business details can change. Please confirm important
              details with the venue or organizer before you travel. If you find an error,{" "}
              <Link href="/contact" className="text-teal underline underline-offset-4">let us know</Link>.
            </p>
          ),
        },
        {
          heading: "Photographs",
          body: (
            <p>
              Photographs belong to their authors and are used under the licenses listed on our{" "}
              <Link href="/photo-credits" className="text-teal underline underline-offset-4">photo credits</Link> page. Reuse must follow each photo&apos;s
              own license.
            </p>
          ),
        },
        {
          heading: "Maps",
          body: (
            <p>
              Map data © OpenStreetMap contributors, available under the{" "}
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="text-teal underline underline-offset-4">
                Open Database License
              </a>
              .
            </p>
          ),
        },
        {
          heading: "Submissions",
          body: <p>When you suggest a place, business or event, you confirm the information is accurate to your knowledge. Editors decide what is published.</p>,
        },
      ]}
    />
  );
}
