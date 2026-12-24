import { zodResolver } from '@hookform/resolvers/zod'
import { App, Checkbox, Input } from 'antd'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { FormField } from '../../../components/common/Form'
import {
  AmountInput,
  DateInput,
  FormColumns,
} from '../../../components/common/inputs'
import { amount, optionalText, requiredDate } from '../../../utils/fields'
import { keepEnterInField } from '../../../utils/keyboard'
import { useUpdateBatch } from '../hooks/useInventory'
import { batchName } from '../movementKinds'
import { StockFormModal } from './StockFormModal'

const schema = z.object({
  batch_number: optionalText(50),
  expiry_date: requiredDate,
  manufacturing_date: z.string().nullable(),
  unit_cost: amount,
  on_hold: z.boolean(),
})

export function EditBatchModal({ batch, onClose }) {
  const { message } = App.useApp()
  const updateBatch = useUpdateBatch()
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      batch_number: batch.batch_number ?? '',
      expiry_date: batch.expiry_date,
      manufacturing_date: batch.manufacturing_date,
      unit_cost: batch.unit_cost,
      on_hold: batch.on_hold,
    },
  })

  return (
    <StockFormModal
      title={`Edit batch: ${batchName(batch)}`}
      okText="Save changes"
      form={form}
      save={(values) => updateBatch.mutateAsync({ id: batch.id, ...values })}
      onSaved={() => message.success('Batch updated')}
      onClose={onClose}
    >
      <FormColumns>
        <FormField control={form.control} name="batch_number" label="Batch number (optional)">
          {(field) => <Input {...field} onKeyDown={keepEnterInField} />}
        </FormField>
        <FormField control={form.control} name="expiry_date" label="Expiry date">
          {(field) => <DateInput {...field} />}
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
      <FormField
        control={form.control}
        name="on_hold"
        hint="A batch on hold cannot be issued, for example during a recall."
      >
        {({ value, onChange, ...field }) => (
          <Checkbox {...field} checked={value} onChange={(e) => onChange(e.target.checked)}>
            Put on hold
          </Checkbox>
        )}
      </FormField>
    </StockFormModal>
  )
}
