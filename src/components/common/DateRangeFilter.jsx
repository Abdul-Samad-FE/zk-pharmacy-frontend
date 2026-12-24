import { DatePicker } from 'antd'
import dayjs from 'dayjs'

import { pharmacyToday } from '../../utils/dateTime'

const toText = (day) => day?.format('YYYY-MM-DD') ?? ''

/** `filters` holds date_from and date_to as text. `required` leaves no way to clear them. */
export function DateRangeFilter({ filters, onChange, required = false }) {
  const today = dayjs(pharmacyToday())
  const lastMonth = today.subtract(1, 'month')
  return (
    <DatePicker.RangePicker
      aria-label="Filter by date"
      format="DD MMM YYYY"
      allowClear={!required}
      allowEmpty={required ? false : [true, true]}
      value={[filters.date_from, filters.date_to].map((day) => (day ? dayjs(day) : null))}
      presets={[
        { label: 'Today', value: [today, today] },
        { label: 'This month', value: [today.startOf('month'), today] },
        { label: 'Last month', value: [lastMonth.startOf('month'), lastMonth.endOf('month')] },
        { label: 'This year', value: [today.startOf('year'), today] },
      ]}
      onChange={(range) =>
        onChange({ date_from: toText(range?.[0]), date_to: toText(range?.[1]) })
      }
    />
  )
}
