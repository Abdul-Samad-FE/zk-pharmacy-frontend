import { zodResolver } from '@hookform/resolvers/zod'
import { App, Input } from 'antd'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { FormField } from '../../../components/common/Form'
import { QuantityInput } from '../../../components/common/inputs'
import { optionalText, wholeNumber } from '../../../utils/fields'
import { useRecordCount } from '../hooks/useInventory'
import { batchName } from '../movementKinds'
import { StockFormModal } from './StockFormModal'

const schema = z.object({ counted_quantity: wholeNumber, note: optionalText(500) })

/** Sets a batch to the number of units actually found on the shelf. */
export function CountModal({ batch, onClose }) {
  const { message } = App.useApp()
  const recordCount = useRecordCount()
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { counted_quantity: null, note: '' },
  })

  return (
    <StockFormModal
      title={`Correct the count: ${batchName(batch)}`}
      okText="Save count"
      form={form}
      save={(values) =>
        recordCount.mutateAsync({
          batch_id: batch.id,
          expected_quantity: batch.quantity,
          ...values,
        })
      }
      onSaved={() => message.success('Count saved')}
      onClose={onClose}
    >
      <FormField
        control={form.control}
        name="counted_quantity"
        label="Units found on the shelf"
        hint={`The system shows ${batch.quantity}.`}
      >
        {(field) => <QuantityInput {...field} autoFocus />}
      </FormField>
      <FormField control={form.control} name="note" label="Note (optional)">
        {(field) => <Input.TextArea {...field} rows={2} />}
      </FormField>
    </StockFormModal>
  )
}
