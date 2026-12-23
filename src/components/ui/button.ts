const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-center font-bold disabled:opacity-60";

export const primaryButton = `${base} bg-action text-on-action hover:underline underline-offset-4`;
export const quietButton = `${base} border border-field bg-sheet text-ink hover:border-ink`;
export const textLink = "font-bold text-action underline underline-offset-4 decoration-1 hover:decoration-2";
export const field = "min-h-11 w-full rounded-lg border border-field bg-sheet px-3 py-2 text-ink placeholder:text-soft";
export const card = "rounded-xl border border-line bg-sheet";
/** A card that is one large link: the link inside stretches over it. */
export const linkCard = `${card} relative hover:border-field has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-action`;
export const stretchedLink = "underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-xl hover:underline";
