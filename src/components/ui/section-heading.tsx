import type { ReactNode } from "react";

type Props = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  as?: "h1" | "h2";
  tone?: "dark" | "light";
  align?: "left" | "center";
  className?: string;
  id?: string;
};

/** Gold-rule eyebrow + serif title, used to open every content section. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  as: Tag = "h2",
  tone = "dark",
  align = "left",
  className = "",
  id,
}: Props) {
  const light = tone === "light";
  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} max-w-xl ${className}`}>
      <p
        className={`flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] ${
          align === "center" ? "justify-center" : ""
        } ${light ? "text-gold" : "text-gold-deep"}`}
      >
        <span aria-hidden className="h-px w-8 bg-current" />
        {eyebrow}
      </p>
      <Tag
        id={id}
        className={`mt-3 text-3xl leading-tight sm:text-4xl ${light ? "text-white" : "text-teal"}`}
      >
        {title}
      </Tag>
      {description ? (
        <p className={`mt-4 text-base leading-relaxed ${light ? "text-white/80" : "text-muted"}`}>{description}</p>
      ) : null}
    </div>
  );
}
