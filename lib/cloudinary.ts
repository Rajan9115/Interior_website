/**
 * Cloudinary URL transformation helper for responsive thumbnails and
 * automatic WebP/AVIF negotiation without extra runtime dependencies.
 */
export function getOptimizedCloudinaryUrl(
  url: string,
  options: { width?: number; height?: number; crop?: "limit" | "fill" | "fit" } = {}
): string {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }

  const transforms: string[] = ["f_auto", "q_auto"];
  if (options.width) transforms.push(`w_${options.width}`);
  if (options.height) transforms.push(`h_${options.height}`);
  if (options.crop) {
    transforms.push(`c_${options.crop}`);
    if (options.crop === "fill") transforms.push("g_auto");
  } else if (options.width || options.height) {
    transforms.push("c_limit");
  }

  const marker = "/upload/";
  const idx = url.indexOf(marker);
  if (idx === -1) return url;

  const prefix = url.slice(0, idx + marker.length);
  const rest = url.slice(idx + marker.length);

  // Skip if already transformed with f_auto/q_auto
  if (rest.startsWith("f_auto")) {
    return url;
  }

  return `${prefix}${transforms.join(",")}/${rest}`;
}
