import { Mail, MapPin, Phone } from "lucide-react";
import { InfoPanel, InfoRow } from "@/components/ui/detail";
import { PageHeader } from "@/components/ui/page-header";
import { getSiteSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { ContactForm } from "./contact-form";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Send a message, suggest a place, business or event, or report a correction to Discover Malolos.",
  path: "/contact",
});

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const hasDetails = settings.contactEmail || settings.contactPhone || settings.contactAddress;

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Get in Touch"
        description="Suggest a place, business or event, point out something we got wrong, or just say hello."
        crumbs={[{ label: "Contact" }]}
      />
      <div className="container-page grid gap-12 py-14 lg:grid-cols-[1fr_22rem] lg:py-20">
        <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
          <h2 className="text-2xl text-teal">Send a message</h2>
          <p className="mt-1 text-sm text-muted">Suggestions are reviewed before anything is published.</p>
          <div className="mt-6">
            <ContactForm />
          </div>
        </div>

        <div className="space-y-6">
          {hasDetails ? (
            <InfoPanel title="Contact details">
              {settings.contactEmail ? (
                <InfoRow icon={Mail} label="Email">
                  <a href={`mailto:${settings.contactEmail}`} className="text-teal underline underline-offset-4">
                    {settings.contactEmail}
                  </a>
                </InfoRow>
              ) : null}
              {settings.contactPhone ? (
                <InfoRow icon={Phone} label="Phone">
                  {settings.contactPhone}
                </InfoRow>
              ) : null}
              {settings.contactAddress ? (
                <InfoRow icon={MapPin} label="Address">
                  {settings.contactAddress}
                </InfoRow>
              ) : null}
            </InfoPanel>
          ) : null}
          <aside className="rounded-2xl bg-sand/70 p-6 text-sm leading-relaxed text-muted">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-gold-deep">Please note</h2>
            <p className="mt-3">{site.transparency}</p>
            <p className="mt-3">For official city services, permits or emergencies, contact the City Government of Malolos or the proper agency directly.</p>
          </aside>
        </div>
      </div>
    </>
  );
}
