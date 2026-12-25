import { zodResolver } from '@hookform/resolvers/zod'
import { App, Input, Radio, Select } from 'antd'
import { useForm, useWatch } from 'react-hook-form'
import styled from 'styled-components'
import { z } from 'zod'

import { FormField } from '../../../components/common/Form'
import {
  AmountInput,
  DateInput,
  FormColumns,
  QuantityInput,
} from '../../../components/common/inputs'
import { amount, optionalText, quantity, requiredDate } from '../../../utils/fields'
import { keepEnterInField } from '../../../utils/keyboard'
import { formatAmount, toPaisa } from '../../../utils/money'
import { useAddStock } from '../hooks/useInventory'
import { kindOptions } from '../movementKinds'
import { PURCHASE_TYPES, rupees, totalCost } from '../purchases'
import { StockFormModal } from './StockFormModal'

const Totals = styled.p`
  display: flex;
  flex-wrap: wrap;
  gap: 4px 24px;
`

const purchaseOptions = Object.entries(PURCHASE_TYPES).map(([value, { label, hint }]) => ({
  value,
  label: `${label}: ${hint.toLowerCase()}`,
}))

// Checked even while other fields are still wrong, so all messages show at once.
const purchaseRule = (field, message, isValid) => [
  (values) => values.kind !== 'received' || isValid(values),
  { path: [field], message, when: () => true },
]

const schema = z
  .object({
    kind: z.string(),
    purchase_type: z.string().nullable(),
    initial_payment: amount,
    payment_received_by: optionalText(100),
    quantity,
    expiry_date: requiredDate,
    batch_number: optionalText(50),
    manufacturing_date: z.string().nullable(),
    unit_cost: amount,
    reference: optionalText(100),
    note: optionalText(500),
  })
  .refine(
    ...purchaseRule('purchase_type', 'Choose counter or credit stock', (values) =>
      Boolean(values.purchase_type),
    ),
  )
  .refine(
    ...purchaseRule('unit_cost', 'Enter what one unit cost', (values) => Boolean(values.unit_cost)),
  )
  .refine(
    ...purchaseRule('initial_payment', 'This is more than the total cost', (values) => {
      const cost = totalCost(values.quantity, values.unit_cost)
      const paid = toPaisa(values.initial_payment)
      return values.purchase_type !== 'credit' || cost === null || paid === null || paid <= cost
    }),
  )
  .refine(
    ...purchaseRule(
      'payment_received_by',
      'Enter who received the money',
      (values) =>
        values.purchase_type !== 'credit' ||
        !(toPaisa(values.initial_payment) > 0n) ||
        Boolean(values.payment_received_by),
    ),
  )
  // The server refuses payment details that do not belong to the entry.
  .transform((values) => {
    const isPurchase = values.kind === 'received'
    const paysNow =
      isPurchase && values.purchase_type === 'credit' && toPaisa(values.initial_payment) > 0n
    return {
      ...values,
      purchase_type: isPurchase ? values.purchase_type : null,
      initial_payment: paysNow ? values.initial_payment : null,
      payment_received_by: paysNow ? values.payment_received_by : null,
    }
  })

export function AddStockModal({ product, onClose }) {
  const { message } = App.useApp()
  const addStock = useAddStock()
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      kind: 'received',
      purchase_type: null,
      initial_payment: null,
      payment_received_by: '',
      quantity: null,
      expiry_date: null,
      batch_number: '',
      manufacturing_date: null,
      unit_cost: product.purchase_price,
      reference: '',
      note: '',
    },
  })

  const [kind, purchaseType, units, unitCost, paidNow] = useWatch({
    control: form.control,
    name: ['kind', 'purchase_type', 'quantity', 'unit_cost', 'initial_payment'],
  })
  const isPurchase = kind === 'received'
  const isCredit = isPurchase && purchaseType === 'credit'
  const cost = totalCost(units, unitCost)
  const left = cost === null ? null : cost - (toPaisa(paidNow) ?? 0n)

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
        <FormField control={form.control} name="expiry_date" label="Expiry date">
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
        <FormField control={form.control} name="unit_cost" label={isPurchase ? 'Cost per unit' : 'Cost per unit (optional)'}>
          {(field) => <AmountInput {...field} />}
        </FormField>
      </FormColumns>
      {isPurchase && (
        <>
          <FormField control={form.control} name="purchase_type" label="How is this stock paid for?">
            {({ id, ...field }) => (
              <Radio.Group {...field} id={id} options={purchaseOptions} />
            )}
          </FormField>
          {isCredit && (
            <FormColumns>
              <FormField
                control={form.control}
                name="initial_payment"
                label="Paid now (optional)"
                hint="Leave empty if nothing is paid yet. Record later payments in Stock Movements."
              >
                {(field) => <AmountInput {...field} />}
              </FormField>
              <FormField
                control={form.control}
                name="payment_received_by"
                label="Received by"
                hint="Name of the person who takes the money."
              >
                {(field) => <Input {...field} disabled={!(toPaisa(paidNow) > 0n)} />}
              </FormField>
            </FormColumns>
          )}
          {cost !== null && (
            <Totals aria-live="polite">
              <span>
                Total stock cost: <strong>{formatAmount(rupees(cost))}</strong>
              </span>
              {isCredit && left >= 0n && (
                <span>
                  Left to pay: <strong>{formatAmount(rupees(left))}</strong>
                </span>
              )}
            </Totals>
          )}
        </>
      )}
      <FormField control={form.control} name="reference" label="Reference (optional)">
        {(field) => <Input {...field} />}
      </FormField>
      <FormField control={form.control} name="note" label="Note (optional)">
        {(field) => <Input.TextArea {...field} rows={2} />}
      </FormField>
    </StockFormModal>
  )
}
