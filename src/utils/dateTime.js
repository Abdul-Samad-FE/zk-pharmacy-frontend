import { APP_TIMEZONE } from '../constants/app'

const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: APP_TIMEZONE,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** Format an API timestamp in the pharmacy's timezone, not the browser's. */
export function formatDateTime(value) {
  return value ? dateTimeFormat.format(new Date(value)) : '–'
}

/** Today's date at the pharmacy, as YYYY-MM-DD. */
export function pharmacyToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: APP_TIMEZONE }).format(new Date())
}

/** The period from the first of this month to today at the pharmacy. */
export function thisMonth() {
  const today = pharmacyToday()
  return { date_from: `${today.slice(0, 8)}01`, date_to: today }
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  // A calendar date has no timezone, so it is read and shown as UTC to stay unchanged.
  timeZone: 'UTC',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

/** Format a plain API date such as 2027-03-24. */
export function formatDate(value) {
  return dateFormat.format(new Date(`${value}T00:00:00Z`))
}
