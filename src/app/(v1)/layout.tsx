import { VersionOneFooter } from "@/components/home/version-one-footer";
import { SiteHeader } from "@/components/site/site-header";

/** Version 1 keeps its original header and footer. */
export default function VersionOneLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-gold px-5 py-3 font-semibold text-teal-deep focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteHeader classic />
      <main id="main" className="flex-1">
        {children}
      </main>
      <VersionOneFooter />
    </>
  );
}
