import { zodResolver } from '@hookform/resolvers/zod'
import { App, Input } from 'antd'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { FormField } from '../../../components/common/Form'
import { optionalText } from '../../../utils/fields'
import { useReverseMovement } from '../hooks/useInventory'
import { MOVEMENT_KINDS } from '../movementKinds'
import { StockFormModal } from './StockFormModal'

const schema = z.object({ note: optionalText(500).min(1, 'Say why this is cancelled') })

export function ReverseModal({ movement, onClose }) {
  const { message } = App.useApp()
  const reverse = useReverseMovement()
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { note: '' } })
  const units = Math.abs(movement.quantity)

  return (
    <StockFormModal
      title={`Cancel entry: ${MOVEMENT_KINDS[movement.kind]}, ${movement.product.name}`}
      okText="Cancel entry"
      cancelText="Go back"
      danger
      form={form}
      save={(values) => reverse.mutateAsync({ id: movement.id, ...values })}
      onSaved={() => message.success('Entry cancelled')}
      onClose={onClose}
    >
      <p>
        {movement.quantity > 0
          ? `${units} units will be taken out of stock again.`
          : `${units} units will be put back into stock.`}{' '}
        Both entries stay in the history.
      </p>
      <FormField control={form.control} name="note" label="Why is this entry being cancelled?">
        {(field) => <Input.TextArea {...field} rows={2} autoFocus />}
      </FormField>
    </StockFormModal>
  )
}
