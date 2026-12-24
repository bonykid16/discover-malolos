import { GlassFooter } from "@/components/world/glass-footer";
import { SiteHeader } from "@/components/site/site-header";

/** The homepage has frosted glass bars, because the 3D scene moves behind them; the other pages use (site)/layout. */
export default function HomeLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-gold px-5 py-3 font-semibold text-teal-deep focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteHeader frosted />
      <main id="main" className="flex-1">
        {children}
      </main>
      <GlassFooter />
    </>
  );
}
