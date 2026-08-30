const rawBase = import.meta.env.BASE_URL || "/";
const basePath = rawBase === "/" ? "" : rawBase.replace(/\/$/, "");

/** Prefix a site-internal URL with Astro's deployment base path. */
export function sitePath(path: string): string {
  if (!path || path.startsWith("#") || /^(?:[a-z]+:)?\/\//i.test(path)) return path;
  const absolute = path.startsWith("/") ? path : `/${path}`;
  if (basePath && (absolute === basePath || absolute.startsWith(`${basePath}/`))) return absolute;
  return `${basePath}${absolute}` || "/";
}
