import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { LoadingScreen } from "@/components/world/loading-screen";

/** The 3D homepage. Its footer is see-through, because the scene stands behind it. */
export default function HomeLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-gold px-5 py-3 font-semibold text-teal-deep focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <LoadingScreen />
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter overScene />
    </>
  );
}
