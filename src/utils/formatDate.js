export function formatDate(date) {
  if (!date) return ''
  const parsed = new Date(`${date}T00:00:00`)
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(
    parsed,
  )
}
