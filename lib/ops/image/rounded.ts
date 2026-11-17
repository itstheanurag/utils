/** Use the shortest side for circular corners in both CSS preview and export. */
export function imageCornerRadius(
  width: number,
  height: number,
  percent: number,
) {
  return (
    (Math.min(width, height) *
      Math.max(0, Math.min(50, Number.isFinite(percent) ? percent : 20))) /
    100
  );
}
export function imageCornerRadiusCss(
  width: number,
  height: number,
  percent: number,
) {
  if (width <= 0 || height <= 0) return "0px";
  const radius = imageCornerRadius(width, height, percent);
  return `${(radius / width) * 100}% / ${(radius / height) * 100}%`;
}
