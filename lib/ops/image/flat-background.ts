/** Remove only edge-connected background colours, preserving matching colours inside the subject. */
export function removeFlatBackground(
  frame: { width: number; height: number; data: Uint8ClampedArray },
  tolerance: number,
  softness: number,
) {
  const { width, height, data } = frame;
  const count = width * height;
  const visited = new Uint8Array(count);
  const queue = new Uint32Array(count);
  const samples = [0, width - 1, (height - 1) * width, count - 1]
    .filter((pixel) => data[pixel * 4 + 3] > 0)
    .map((pixel) => [
      data[pixel * 4],
      data[pixel * 4 + 1],
      data[pixel * 4 + 2],
    ]);
  let head = 0;
  let tail = 0;

  function enqueue(pixel: number) {
    if (visited[pixel]) return;
    visited[pixel] = 1;
    const i = pixel * 4;
    let distance = Infinity;
    for (const [r, g, b] of samples) {
      distance = Math.min(
        distance,
        Math.hypot(data[i] - r, data[i + 1] - g, data[i + 2] - b),
      );
    }
    if (data[i + 3] !== 0 && distance > tolerance + softness) return;
    const alpha = data[i + 3];
    data[i + 3] =
      distance <= tolerance || !softness
        ? 0
        : Math.round((alpha * (distance - tolerance)) / softness);
    queue[tail++] = pixel;
  }
  for (let x = 0; x < width; x++) {
    enqueue(x);
    enqueue((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    enqueue(y * width);
    enqueue(y * width + width - 1);
  }
  while (head < tail) {
    const pixel = queue[head++];
    const x = pixel % width;
    if (x > 0) enqueue(pixel - 1);
    if (x + 1 < width) enqueue(pixel + 1);
    if (pixel >= width) enqueue(pixel - width);
    if (pixel + width < count) enqueue(pixel + width);
  }
}
