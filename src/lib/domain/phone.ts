/**
 * Phone display formatting, ported from legacy Contact#formatted_phone.
 *
 * Legacy stored phone as a bigint and only handled 7- or 10-digit US numbers.
 * Phone is now free text, so we format recognizable US numbers but fall back to
 * the original string for anything else (international, extensions, etc.).
 */
export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return 'None'

  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
  }
  if (digits.length === 7) {
    return `${digits.slice(0, 3)}-${digits.slice(3)}`
  }
  return phone.trim()
}
