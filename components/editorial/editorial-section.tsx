import type { ReactNode } from "react";

export function EditorialSection({
  id,
  eyebrow,
  title,
  wide = false,
  children,
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  /** Use the full content width for tables, matrices and card grids. */
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="border-b border-dashed border-ink/20 px-5 py-6 sm:px-8 lg:px-10"
    >
      <div
        className={
          wide ? "mx-auto w-full max-w-none" : "mx-auto w-full max-w-5xl"
        }
      >
        {eyebrow && <p className="mono-label text-brand">{eyebrow}</p>}
        {title && (
          <h2
            className={`serif text-3xl leading-none tracking-[-0.03em] ${
              eyebrow ? "mt-2" : ""
            }`}
          >
            {title}
          </h2>
        )}
        <div className={eyebrow || title ? "mt-4" : ""}>{children}</div>
      </div>
    </section>
  );
}
