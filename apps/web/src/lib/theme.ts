export const THEME_STORAGE_KEY = 'news-summary-theme'

export const THEME_CHOICES = ['light', 'dark', 'system'] as const

export type ThemeChoice = (typeof THEME_CHOICES)[number]

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return typeof value === 'string' && (THEME_CHOICES as readonly string[]).includes(value)
}

/**
 * Runs before first paint, inlined into <head>.
 *
 * The server cannot know the visitor's choice — it lives in localStorage — so
 * the class has to be applied by the client before anything renders. Doing it
 * in a component (or even in the client entry) is too late: the browser paints
 * the light theme first and a dark-mode visitor sees a white flash.
 *
 * Kept dependency-free and stringified rather than imported, because it has to
 * run as a blocking inline script.
 */
export const THEME_INIT_SCRIPT = `(function(){try{
var stored=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
var dark=stored==="dark"||((stored===null||stored==="system")&&matchMedia("(prefers-color-scheme: dark)").matches);
document.documentElement.classList.toggle("dark",dark);
}catch(e){}})()`

/** Applies a choice immediately and remembers it. */
export function applyTheme(choice: ThemeChoice) {
  const dark =
    choice === 'dark' ||
    (choice === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)

  document.documentElement.classList.toggle('dark', dark)

  try {
    localStorage.setItem(THEME_STORAGE_KEY, choice)
  } catch {
    // Private browsing / storage disabled — the choice just will not persist.
  }
}

export function readStoredTheme(): ThemeChoice {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return isThemeChoice(stored) ? stored : 'system'
  } catch {
    return 'system'
  }
}
