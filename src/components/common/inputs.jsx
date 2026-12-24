import { DatePicker, InputNumber } from 'antd'
import dayjs from 'dayjs'
import styled from 'styled-components'

import { keepEnterInField } from '../../utils/keyboard'

/** Two form columns on wide screens, one on phones. */
export const FormColumns = styled.div`
  display: grid;
  column-gap: 16px;

  ${({ theme }) => theme.desktop} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .ant-picker,
  .ant-input-number {
    width: 100%;
  }
`

/** A calendar date as text (YYYY-MM-DD), or null. */
export function DateInput({ value, onChange, ...props }) {
  return (
    <DatePicker
      {...props}
      format="DD MMM YYYY"
      onKeyDown={keepEnterInField}
      value={value ? dayjs(value) : null}
      onChange={(date) => onChange(date ? date.format('YYYY-MM-DD') : null)}
    />
  )
}

/** An amount in rupees, kept as text so that it stays exact. */
export function AmountInput(props) {
  return <InputNumber {...props} stringMode min="0" precision={2} controls={false} prefix="Rs" />
}

export function QuantityInput(props) {
  return <InputNumber min={0} {...props} precision={0} />
}
