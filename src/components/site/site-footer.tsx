import Link from "next/link";
import { cacheLife } from "next/cache";
import { Mail, MapPin, Phone } from "lucide-react";
import { getSiteSettings } from "@/lib/data";
import { footerNav, site } from "@/lib/site";
import { HeritageSkyline } from "./heritage-skyline";
import { Logo } from "./logo";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export async function SiteFooter() {
  const settings = await getSiteSettings();
  const hasContact = settings.contactEmail || settings.contactPhone || settings.contactAddress;

  return (
    <footer className="relative mt-auto overflow-hidden bg-teal-deep text-white/80">
      <HeritageSkyline className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full text-white/[0.06]" />

      <div className="container-page relative pt-20">
        <p className="max-w-3xl font-serif text-3xl leading-tight text-white sm:text-4xl lg:text-5xl">
          Explore our heritage. Discover our city. <span className="italic text-gold">Experience Malolos.</span>
        </p>
        <div aria-hidden className="mt-10 flex items-center gap-4 text-gold/60">
          <span className="h-px flex-1 bg-current" />
          <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
            <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" />
          </svg>
          <span className="h-px flex-1 bg-current" />
        </div>
      </div>

      <div className="container-page relative grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)_1.2fr]">
        <div className="max-w-sm">
          <Logo tone="light" />
          <p className="mt-5 text-sm leading-relaxed text-white/70">{site.description}</p>
          {settings.socials.length > 0 ? (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Social media">
              {settings.socials.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-4 text-xs font-medium hover:border-gold hover:text-gold"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {footerNav.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-gold">{group.title}</h2>
            <ul className="mt-3">
              {group.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-11 items-center text-sm hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-gold">Get in touch</h2>
          {hasContact ? (
            <ul className="mt-4 space-y-3 text-sm">
              {settings.contactAddress ? (
                <li className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" />
                  {settings.contactAddress}
                </li>
              ) : null}
              {settings.contactEmail ? (
                <li className="flex gap-3">
                  <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" />
                  <a href={`mailto:${settings.contactEmail}`} className="hover:text-white">
                    {settings.contactEmail}
                  </a>
                </li>
              ) : null}
              {settings.contactPhone ? (
                <li className="flex gap-3">
                  <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" />
                  <a href={`tel:${settings.contactPhone.replace(/\s/g, "")}`} className="hover:text-white">
                    {settings.contactPhone}
                  </a>
                </li>
              ) : null}
            </ul>
          ) : (
            <p className="mt-4 text-sm leading-relaxed">
              Questions, corrections or a place we should feature?{" "}
              <Link href="/contact" className="font-medium text-gold underline-offset-4 hover:underline">
                Send us a message
              </Link>
              .
            </p>
          )}
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-page flex flex-col gap-4 py-6 text-xs text-white/60 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-2xl leading-relaxed">{site.transparency}</p>
          <div className="flex flex-wrap items-center gap-x-5">
            <span>
              © <CopyrightYear /> {site.name}
            </span>
            <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-white">
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
