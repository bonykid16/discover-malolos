/** The last word is the one that stays; it is also what shows when motion is reduced. */
const words = ["churches.", "ancestral houses.", "sweets.", "festivals.", "history."];
const lead = "Come to Malolos for its".split(" ");

/**
 * Hero line. On load each word sharpens out of a soft blur in turn; the last word then turns
 * over a few times and settles. Pure CSS; with reduced motion the finished line shows at once.
 */
export function HeroHeadline() {
  return (
    <div className="hero-headline pointer-events-none absolute inset-x-0 bottom-48 z-10 md:bottom-44">
      <div className="container-page text-white [text-shadow:0_2px_18px_rgb(0_0_0/.35)]">
        <p className="sr-only">Come to Malolos for its churches, ancestral houses, sweets, festivals and history.</p>
        <p aria-hidden className="hh-line font-serif text-4xl leading-[1.1] sm:text-6xl lg:text-7xl">
          {lead.map((w, i) => (
            <span key={w} className="inline-block">
              <span className="hh-word inline-block" style={{ "--i": i } as React.CSSProperties}>
                {w}
                {i < lead.length - 1 ? "\u00a0" : ""}
              </span>
            </span>
          ))}
          <span className="hh-mask block h-[1.1em] overflow-clip text-gold">
            <span className="hh-word block" style={{ "--i": lead.length } as React.CSSProperties}>
              <span className="rotating-word block">
                {words.map((w) => (
                  <span key={w} className="block h-[1.1em]">
                    {w}
                  </span>
                ))}
              </span>
            </span>
          </span>
        </p>
      </div>
    </div>
  );
}
