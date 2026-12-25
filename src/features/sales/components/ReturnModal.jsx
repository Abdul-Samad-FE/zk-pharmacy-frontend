import { zodResolver } from '@hookform/resolvers/zod'
import { App, Checkbox, Input, InputNumber, Select } from 'antd'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import styled from 'styled-components'
import { z } from 'zod'

import { FormField } from '../../../components/common/Form'
import { optionalText } from '../../../utils/fields'
import { keepEnterInField } from '../../../utils/keyboard'
import { formatAmount, fromPaisa } from '../../../utils/money'
import { createRequestKeys } from '../../../utils/randomKey'
import { StockFormModal } from '../../inventory/components/StockFormModal'
import { batchName } from '../../inventory/movementKinds'
import { useReturnItems } from '../hooks/useSales'
import { paymentOptions } from '../paymentMethods'
import { refundOf } from '../saleMath'

const Items = styled.ul`
  margin: 0 0 16px;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 12px;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid ${({ theme }) => theme.color.border};
  }

  .name {
    flex: 1 1 180px;
  }

  small {
    display: block;
    color: ${({ theme }) => theme.color.textSecondary};
  }
`

const schema = z.object({
  refund_method: z.string(),
  reason: optionalText(500).min(1, 'Say why the items came back'),
})

export function ReturnModal({ sale, onClose, onReturned }) {
  const { modal } = App.useApp()
  const returnItems = useReturnItems()
  const [requestKeys] = useState(createRequestKeys)
  // sale item id -> { quantity, restock }
  const [chosen, setChosen] = useState({})
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { refund_method: sale.payment_method, reason: '' },
  })

  const choiceOf = (item) => ({ quantity: 0, restock: true, ...chosen[item.id] })
  const change = (item, values) =>
    setChosen((current) => ({ ...current, [item.id]: { ...choiceOf(item), ...values } }))

  const items = sale.items.filter((item) => item.returned_quantity < item.quantity)
  const lines = items
    .map((item) => ({ item, ...choiceOf(item) }))
    .filter((line) => line.quantity > 0)
  const refund = lines.reduce((sum, { item, quantity }) => sum + refundOf(item, quantity), 0n)

  const save = (values) => {
    const body = {
      items: lines.map(({ item, quantity, restock }) => ({
        sale_item_id: item.id,
        quantity,
        restock,
      })),
      ...values,
    }
    return returnItems.mutateAsync({
      section: sale.section,
      id: sale.id,
      request_key: requestKeys.keyFor(body),
      ...body,
    })
  }

  return (
    <StockFormModal
      title={`Return items: invoice ${sale.number}`}
      okText={`Refund ${formatAmount(fromPaisa(refund))}`}
      okDisabled={lines.length === 0}
      danger
      form={form}
      save={save}
      onSaved={(updated) => {
        modal.success({
          title: 'Return recorded',
          content: `Give back ${formatAmount(updated.returns.at(-1).refund_total)}.`,
        })
        onReturned()
      }}
      onClose={onClose}
    >
      <Items aria-label="Items that can be returned">
        {items.map((item) => {
          const { quantity, restock } = choiceOf(item)
          const left = item.quantity - item.returned_quantity
          return (
            <li key={item.id}>
              <span className="name">
                {item.product_name}
                <small>
                  {batchName(item)}, {left} can be returned
                </small>
              </span>
              <InputNumber
                aria-label={`Units of ${item.product_name} to return`}
                min={0}
                max={left}
                precision={0}
                value={quantity}
                onKeyDown={keepEnterInField}
                onChange={(value) => change(item, { quantity: value ?? 0 })}
              />
              <Checkbox
                checked={restock}
                onChange={(event) => change(item, { restock: event.target.checked })}
              >
                Put back on the shelf
              </Checkbox>
            </li>
          )
        })}
      </Items>
      <FormField control={form.control} name="refund_method" label="Refund by">
        {(field) => <Select {...field} options={paymentOptions} />}
      </FormField>
      <FormField control={form.control} name="reason" label="Reason">
        {(field) => <Input.TextArea {...field} rows={2} />}
      </FormField>
    </StockFormModal>
  )
}
