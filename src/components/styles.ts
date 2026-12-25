/**
 * Shared class recipes for the sharpie-outlined UI.
 *
 * These were previously duplicated across the forms and the gallery filters,
 * which let them drift apart. Keep new form controls and pills pointing here.
 */

export const inputClass =
  "w-full px-3 py-2.5 sharpie-flat bg-white text-ink text-sm placeholder:text-navy/40 focus:outline-none focus:border-purple transition-colors";

export const primaryButtonClass =
  "sharpie px-6 py-2.5 bg-navy text-paper text-xs uppercase tracking-widest hover:bg-magenta transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

export const eyebrowClass = "text-xs uppercase tracking-widest text-purple";

export const errorClass = "text-sm text-magenta";

/** Toggle pill, styled as a paper tag — gallery category filters. */
export function pillClass(active: boolean) {
  return [
    "sharpie-flat px-4 py-1.5 font-typewriter text-sm uppercase tracking-wider transition-colors",
    active
      ? "bg-ink text-paper"
      : "bg-paper text-ink hover:bg-white odd:-rotate-1 even:rotate-1",
  ].join(" ");
}
