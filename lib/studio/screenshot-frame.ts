/** Browser chrome uses a 1000px design width, independent of source resolution. */
export function fitScreenshotFrame(
  sourceWidth: number,
  sourceHeight: number,
  availableWidth: number,
  availableHeight: number,
  contentScale: number,
  barHeight: number,
) {
  const chromeRatio = barHeight / 1000;
  const fit =
    Math.min(
      availableWidth / sourceWidth,
      availableHeight / (sourceHeight + sourceWidth * chromeRatio),
    ) * contentScale;
  const width = sourceWidth * fit;
  const height = sourceHeight * fit;
  const chromeScale = width / 1000;
  return { width, height, chromeScale, barHeight: barHeight * chromeScale };
}
