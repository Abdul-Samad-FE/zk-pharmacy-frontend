import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, App, Input, Select } from 'antd'
import { useForm, useWatch } from 'react-hook-form'
import styled from 'styled-components'
import { z } from 'zod'

import { FormField } from '../../../components/common/Form'
import { FormColumns, QuantityInput } from '../../../components/common/inputs'
import { formatDate } from '../../../utils/dateTime'
import { optionalText, quantity } from '../../../utils/fields'
import { useBatches, useRemoveStock } from '../hooks/useInventory'
import { batchName, kindOptions } from '../movementKinds'
import { StockFormModal } from './StockFormModal'

const Notice = styled.div`
  margin-bottom: 16px;
`

const schema = z
  .object({
    kind: z.string(),
    quantity,
    batch_id: z.number().nullable(),
    reference: optionalText(100),
    note: optionalText(500),
  })
  .refine((values) => values.kind === 'issued' || values.batch_id, {
    path: ['batch_id'],
    message: 'Choose the batch',
  })

const describe = (batch) =>
  [batchName(batch), batch.expiry_date && `expires ${formatDate(batch.expiry_date)}`]
    .filter(Boolean)
    .join(', ')

export function RemoveStockModal({ product, batch, onClose }) {
  const { modal } = App.useApp()
  const removeStock = useRemoveStock()
  const batches = useBatches({ productId: product.id })
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      kind: batch?.expiry_status === 'expired' ? 'expired' : 'issued',
      quantity: null,
      batch_id: batch?.id ?? null,
      reference: '',
      note: '',
    },
  })
  const issuing = useWatch({ control: form.control, name: 'kind' }) === 'issued'

  const batchOptions = (batches.data ?? [])
    .filter((item) => item.quantity > 0)
    .map((item) => ({
      value: item.id,
      label: `${describe(item)} (${item.quantity} left)`,
      disabled: issuing && (item.on_hold || item.expiry_status === 'expired'),
    }))

  // Tells staff which packs to take off the shelf.
  const showResult = (movements) =>
    modal.success({
      title: `Removed from ${product.name}`,
      content: (
        <ul>
          {movements.map((movement) => (
            <li key={movement.id}>
              {-movement.quantity} from {describe(movement)}
            </li>
          ))}
        </ul>
      ),
    })

  return (
    <StockFormModal
      title={`Remove stock: ${product.name}`}
      okText="Remove stock"
      danger
      form={form}
      save={(values) => removeStock.mutateAsync({ product_id: product.id, ...values })}
      onSaved={showResult}
      onClose={onClose}
    >
      {batches.isError && (
        <Notice>
          <Alert type="error" showIcon title={batches.error.message} />
        </Notice>
      )}
      <FormColumns>
        <FormField
          control={form.control}
          name="quantity"
          label="Quantity"
          hint={`${product.usable_quantity} can be issued.`}
        >
          {(field) => <QuantityInput {...field} autoFocus />}
        </FormField>
        <FormField control={form.control} name="kind" label="Reason">
          {(field) => (
            <Select {...field} options={kindOptions('issued', 'damaged', 'expired', 'lost')} />
          )}
        </FormField>
      </FormColumns>
      <FormField
        control={form.control}
        name="batch_id"
        label={issuing ? 'Batch (optional)' : 'Batch'}
        hint={issuing && 'Leave empty to use the stock that expires first.'}
      >
        {({ onChange, ...field }) => (
          <Select
            {...field}
            allowClear
            loading={batches.isPending}
            onChange={(value) => onChange(value ?? null)}
            options={batchOptions}
          />
        )}
      </FormField>
      <FormField control={form.control} name="reference" label="Reference (optional)">
        {(field) => <Input {...field} />}
      </FormField>
      <FormField control={form.control} name="note" label="Note (optional)">
        {(field) => <Input.TextArea {...field} rows={2} />}
      </FormField>
    </StockFormModal>
  )
}
