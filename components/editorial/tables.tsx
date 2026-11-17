import { Check, Minus } from "lucide-react";
import { GridFillers } from "@/components/grid-fillers";

export function FormatComparisonTable({
  aLabel,
  bLabel,
  rows,
}: {
  aLabel: string;
  bLabel: string;
  rows: { label: string; a: string; b: string }[];
}) {
  return (
    <div className="depth-card overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="hidden grid-cols-[150px_1fr_1fr] gap-4 border-b border-line bg-paper/50 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted sm:grid">
        <span />
        <span>{aLabel}</span>
        <span>{bLabel}</span>
      </div>
      {rows.map((row) => (
        <div
          key={row.label}
          className="grid gap-1.5 border-b border-line px-4 py-3 last:border-b-0 sm:grid-cols-[150px_1fr_1fr] sm:gap-4"
        >
          <span className="text-[11.5px] font-medium text-ink/80">
            {row.label}
          </span>
          <span className="text-[12px] leading-relaxed text-muted">
            <span className="mr-1.5 font-mono text-[9px] uppercase tracking-wider text-muted/50 sm:hidden">
              {aLabel}
            </span>
            {row.a}
          </span>
          <span className="text-[12px] leading-relaxed text-muted">
            <span className="mr-1.5 font-mono text-[9px] uppercase tracking-wider text-muted/50 sm:hidden">
              {bLabel}
            </span>
            {row.b}
          </span>
        </div>
      ))}
    </div>
  );
}

export function FeatureMatrix({
  columns,
  features,
}: {
  columns: { name: string; ours?: boolean }[];
  features: { feature: string; values: (string | boolean)[] }[];
}) {
  return (
    <div className="depth-card overflow-x-auto rounded-2xl border border-ink/10 bg-card">
      <table className="w-full min-w-[720px] border-collapse text-left text-[12px]">
        <thead>
          <tr className="border-b border-line bg-paper/50">
            <th
              scope="col"
              className="w-[150px] py-3 pl-4 pr-4 align-bottom text-[10px] font-semibold uppercase tracking-[0.14em] text-muted"
            >
              Feature
            </th>
            {columns.map((column) => (
              <th
                key={column.name}
                scope="col"
                className="px-3 py-2.5 align-bottom font-medium text-ink"
              >
                {column.name}
                {column.ours && (
                  <span className="mt-0.5 block font-mono text-[8px] uppercase tracking-wider text-brand">
                    ours
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {features.map((row) => (
            <tr
              key={row.feature}
              className="border-b border-line last:border-b-0"
            >
              <th
                scope="row"
                className="py-2.5 pl-4 pr-4 align-top font-medium text-ink/70"
              >
                {row.feature}
              </th>
              {columns.map((column, index) => {
                const value = row.values[index];
                return (
                  <td
                    key={column.name}
                    className="px-3 py-2.5 align-top text-muted last:pr-4"
                  >
                    {typeof value === "boolean" ? (
                      value ? (
                        <Check
                          className="h-3.5 w-3.5 text-lime-deep"
                          aria-label="Yes"
                        />
                      ) : (
                        <Minus
                          className="h-3.5 w-3.5 text-muted/40"
                          aria-label="No"
                        />
                      )
                    ) : (
                      value
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function FaqGrid({
  faqs,
  id = "faq",
}: {
  faqs: { question: string; answer: string }[];
  id?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`}>
      <div className="px-5 py-6 sm:px-8 lg:px-10">
        <p className="mono-label text-brand">FAQ</p>
        <h2
          id={`${id}-heading`}
          className="serif mt-2 text-3xl leading-none tracking-[-0.03em]"
        >
          Common questions
        </h2>
      </div>
      <ul className="collapsed-grid list-none grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {faqs.map((faq) => (
          <li key={faq.question} className="min-w-0">
            <div className="h-full bg-white p-4">
              <h3 className="text-[13px] font-medium">{faq.question}</h3>
              <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                {faq.answer}
              </p>
            </div>
          </li>
        ))}
        <GridFillers count={faqs.length} as="li" />
      </ul>
    </section>
  );
}
