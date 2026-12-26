const svgDataUrl = "data:image/svg+xml;utf-8,";

/** Supabase returns the QR code as an unescaped SVG data URL; escape it for an image source. */
export function qrCodeSource(qrCode: string) {
  const svg = qrCode.startsWith(svgDataUrl)
    ? qrCode.slice(svgDataUrl.length)
    : qrCode;
  return svgDataUrl + encodeURIComponent(svg);
}
