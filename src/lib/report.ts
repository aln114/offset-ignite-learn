/** The address of "Report a mistake" for one page, or null when the setting is empty or unusable. */
export function reportHref(target: string, title: string, url: string): string | null {
  if (/^https:\/\/\S+$/.test(target)) return target;
  if (!/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(target)) return null;
  return `mailto:${target}?subject=${encodeURIComponent(`Mistake in: ${title}`)}&body=${encodeURIComponent(`Page: ${url}\n\nWhat is wrong:\n`)}`;
}
