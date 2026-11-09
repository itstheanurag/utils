/**
 * Fills the remaining slots in a collapsed grid so the last row keeps the
 * same shared rules as a complete row. Responsive: one column on mobile,
 * two on tablet and three on desktop.
 */
export function GridFillers({
  count,
  as: Tag = "div",
}: {
  count: number;
  as?: "div" | "li";
}) {
  const fillThree = (3 - (count % 3)) % 3;
  const fillTwo = (2 - (count % 2)) % 2;

  return (
    <>
      {Array.from({ length: fillTwo }).map((_, index) => (
        <Tag
          key={`fill-two-${index}`}
          aria-hidden="true"
          className="hidden bg-paper-2/25 sm:block lg:hidden"
        />
      ))}
      {Array.from({ length: fillThree }).map((_, index) => (
        <Tag
          key={`fill-three-${index}`}
          aria-hidden="true"
          className="hidden bg-paper-2/25 lg:block"
        />
      ))}
    </>
  );
}
