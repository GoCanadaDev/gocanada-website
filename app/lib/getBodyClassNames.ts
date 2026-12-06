export function getBodyClassNames(themePreference?: string): string {
  // Use browser default if cookie is not set
  const isDarkMode = themePreference === `dark`
  // !themePreference && typeof document !== "undefined"
  //   ? window.matchMedia("(prefers-color-scheme: dark)").matches
  //   : themePreference === `dark`
  return [
    `font-sans-serif transition-colors duration-500 ease-in-out`,
    isDarkMode
      ? `dark bg-stone-800 text-stone-300`
      : `bg-[#F9F9F7] text-stone-800`,
  ]
    .join(" ")
    .trim()
}
