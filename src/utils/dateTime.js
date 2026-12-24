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
