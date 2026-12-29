/** Presses sink by one pixel and colours change quickly, so a click always feels answered. */
const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[0.625rem] px-4 py-2 text-center font-bold transition-[background-color,border-color,color,translate] duration-140 ease-out active:translate-y-px disabled:opacity-60 disabled:active:translate-y-0";

export const primaryButton = `${base} bg-action text-on-action hover:bg-action-hover`;
export const quietButton = `${base} border border-field bg-sheet text-ink hover:border-ink hover:bg-page`;
export const textLink = "font-bold text-action underline underline-offset-4 decoration-1 hover:decoration-2";
export const field = "min-h-11 w-full rounded-[0.625rem] border border-field bg-sheet px-3 py-2 text-ink transition-[border-color,box-shadow] duration-120 ease-out placeholder:text-soft hover:border-ink focus-visible:border-action focus-visible:shadow-[0_0_0_3px_var(--ring)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-transparent";
export const card = "rounded-2xl border border-line bg-sheet";
/** A card that is one large link: the link inside stretches over it. */
export const linkCard = `${card} relative transition-[border-color,box-shadow,translate] duration-180 ease-out hover:border-field hover:shadow-lift motion-safe:hover:-translate-y-0.5 has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-action`;
export const stretchedLink = "underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-2xl hover:underline";
