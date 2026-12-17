/**
 * Short, friendly form of a name for greetings and buttons.
 * Uses the first word, unless that word is under 3 characters
 * ("Al", "Li") or the name is a single word, then the full name.
 */
export function shortName(fullName: string | null | undefined, fallback = 'there'): string {
  const name = fullName?.trim()
  if (!name) return fallback
  const first = name.split(/\s+/)[0]
  return first.length >= 3 ? first : name
}
