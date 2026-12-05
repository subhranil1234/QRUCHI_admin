/**
 * Generates a deterministic decorative SVG DataURL QR placeholder
 * for frontend preview testing when the owner hasn't uploaded an image file yet.
 * Clearly labelled as a frontend demonstration preview only.
 */
export function generateDemoQrDataUrl(seedText: string): string {
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r: number, c: number) => {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= size - 7;
    const inBottomLeft = r >= size - 7 && c < 7;
    return inTopLeft || inTopRight || inBottomLeft;
  };

  const finderFilled = (r: number, c: number) => {
    const lr = r >= size - 7 ? r - (size - 7) : r;
    const lc = c >= size - 7 ? c - (size - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  const cell = 10;
  const pad = 20;
  const total = size * cell + pad * 2;
  const rects: string[] = [];

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      let filled = false;
      if (isFinder(r, c)) {
        filled = finderFilled(r, c);
      } else {
        const bit = ((hash >>> ((r * size + c) % 24)) ^ (r * 7 + c * 13)) & 1;
        filled = bit === 1;
      }
      if (filled) {
        rects.push(
          `<rect x="${pad + c * cell}" y="${pad + r * cell}" width="${cell}" height="${cell}" rx="2" fill="#062D1C"/>`
        );
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total + 26}" width="${total}" height="${total + 26}">
  <rect width="100%" height="100%" rx="18" fill="#FFFFFF"/>
  ${rects.join("")}
  <rect x="${total / 2 - 22}" y="${total / 2 - 22}" width="44" height="44" rx="10" fill="#FAF6EF" stroke="#FF9500" stroke-width="3"/>
  <text x="${total / 2}" y="${total / 2 + 5}" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="800" fill="#0B4D2E">QR</text>
  <text x="${total / 2}" y="${total + 14}" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#8C4E00">DEMO PREVIEW QR</text>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
