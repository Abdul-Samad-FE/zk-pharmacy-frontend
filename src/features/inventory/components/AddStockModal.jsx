import { zodResolver } from '@hookform/resolvers/zod'
import { App, Input, Select } from 'antd'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { FormField } from '../../../components/common/Form'
import {
  AmountInput,
  DateInput,
  FormColumns,
  QuantityInput,
} from '../../../components/common/inputs'
import { amount, optionalText, quantity } from '../../../utils/fields'
import { keepEnterInField } from '../../../utils/keyboard'
import { useAddStock } from '../hooks/useInventory'
import { kindOptions } from '../movementKinds'
import { StockFormModal } from './StockFormModal'

const schema = z.object({
  kind: z.string(),
  quantity,
  expiry_date: z.string().nullable(),
  batch_number: optionalText(50),
  manufacturing_date: z.string().nullable(),
  unit_cost: amount,
  reference: optionalText(100),
  note: optionalText(500),
})

export function AddStockModal({ product, onClose }) {
  const { message } = App.useApp()
  const addStock = useAddStock()
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      kind: 'received',
      quantity: null,
      expiry_date: null,
      batch_number: '',
      manufacturing_date: null,
      unit_cost: product.purchase_price,
      reference: '',
      note: '',
    },
  })

  return (
    <StockFormModal
      title={`Add stock: ${product.name}`}
      okText="Add stock"
      form={form}
      save={(values) => addStock.mutateAsync({ product_id: product.id, ...values })}
      onSaved={([movement]) => message.success(`${movement.quantity} units added`)}
      onClose={onClose}
    >
      <FormColumns>
        <FormField control={form.control} name="quantity" label="Quantity">
          {(field) => <QuantityInput {...field} autoFocus />}
        </FormField>
        <FormField control={form.control} name="kind" label="Reason">
          {(field) => (
            <Select {...field} options={kindOptions('received', 'opening', 'returned')} />
          )}
        </FormField>
        <FormField
          control={form.control}
          name="expiry_date"
          label="Expiry date"
          hint="Leave empty only if it never expires."
        >
          {(field) => <DateInput {...field} />}
        </FormField>
        <FormField control={form.control} name="batch_number" label="Batch number (optional)">
          {(field) => <Input {...field} onKeyDown={keepEnterInField} />}
        </FormField>
        <FormField
          control={form.control}
          name="manufacturing_date"
          label="Manufacturing date (optional)"
        >
          {(field) => <DateInput {...field} />}
        </FormField>
        <FormField control={form.control} name="unit_cost" label="Cost per unit (optional)">
          {(field) => <AmountInput {...field} />}
        </FormField>
      </FormColumns>
      <FormField control={form.control} name="reference" label="Reference (optional)">
        {(field) => <Input {...field} />}
      </FormField>
      <FormField control={form.control} name="note" label="Note (optional)">
        {(field) => <Input.TextArea {...field} rows={2} />}
      </FormField>
    </StockFormModal>
  )
}
