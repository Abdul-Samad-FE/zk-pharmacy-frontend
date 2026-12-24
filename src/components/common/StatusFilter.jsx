import { Select } from 'antd'

export function StatusFilter({ value, onChange }) {
  return (
    <Select
      aria-label="Filter by status"
      value={value}
      onChange={onChange}
      options={[
        { value: '', label: 'All statuses' },
        { value: 'true', label: 'Active' },
        { value: 'false', label: 'Inactive' },
      ]}
    />
  )
}
