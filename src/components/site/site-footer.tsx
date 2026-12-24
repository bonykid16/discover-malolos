import Link from "next/link";
import { cacheLife } from "next/cache";
import { getSiteSettings } from "@/lib/data";
import { footerNav, site } from "@/lib/site";
import { Logo } from "./logo";

const columnTitle = "font-sans text-xs font-semibold uppercase tracking-[0.18em] text-teal";
const link = "inline-flex min-h-9 items-center text-[15px] text-charcoal underline-offset-4 hover:text-teal hover:underline lg:min-h-8";
const small = "inline-flex min-h-9 items-center hover:text-teal hover:underline lg:min-h-6";

export async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

/**
 * The compact footer of every page. With `overScene`, on the homepage, it is frosted glass over the 3D
 * church: it takes up less than half of a desktop screen, and chapter 6 of the scene is fitted above it.
 */
export async function SiteFooter({ overScene = false }: { overScene?: boolean }) {
  const { contactEmail, contactPhone, contactAddress, socials } = await getSiteSettings();
  const contacts = [
    ...(contactEmail ? [{ href: `mailto:${contactEmail}`, label: contactEmail }] : []),
    ...(contactPhone ? [{ href: `tel:${contactPhone.replace(/\s/g, "")}`, label: contactPhone }] : []),
    ...socials.map((s) => ({ href: s.url, label: s.label })),
  ];

  return (
    <footer
      {...(overScene ? { "data-chapter": 6, "data-closing": true } : {})}
      className={`relative mt-auto border-t text-charcoal ${
        overScene ? "border-white/85 bg-cream/72 backdrop-blur-[28px] backdrop-saturate-[1.35]" : "border-line bg-sand"
      }`}
    >
      <div className="container-page pb-4 pt-6 lg:pt-9">
        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo />
            <p className="mt-4 hidden max-w-[24ch] font-serif text-2xl leading-snug text-teal sm:block sm:max-w-none lg:max-w-[24ch]">
              Explore our heritage. Discover our city. Experience Malolos.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:col-span-7">
            {footerNav.map((group, i) => (
              <nav key={group.title} aria-label={group.title} className={i === 2 ? "col-span-2 sm:col-span-1" : ""}>
                <h2 className={columnTitle}>{group.title}</h2>
                {/* On phones the third group runs along one line instead of opening another column. */}
                <ul className={`mt-1 lg:mt-2 ${i === 2 ? "flex flex-wrap gap-x-6 sm:block" : ""}`}>
                  {group.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={link}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {contactAddress || contacts.length ? (
          <ul className="mt-4 flex flex-wrap items-center gap-x-6">
            {contactAddress ? <li className="text-[15px]">{contactAddress}</li> : null}
            {contacts.map((c) => (
              <li key={c.href}>
                <a href={c.href} className={link} {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4 flex flex-col gap-x-10 gap-y-1 border-t border-teal/20 pt-4 text-[13px] leading-relaxed lg:mt-6 lg:flex-row lg:justify-between">
          <p className="max-w-[52rem]">
            {site.transparency}
            {overScene ? " The 3D church is a simplified illustration drawn from photographs, not a measured model." : null}
          </p>
          <div className="flex shrink-0 flex-wrap items-center gap-x-5 lg:self-start">
            <span>
              © <CopyrightYear /> {site.name}
            </span>
            <Link href="/privacy" className={small}>
              Privacy Policy
            </Link>
            <Link href="/terms" className={small}>
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
