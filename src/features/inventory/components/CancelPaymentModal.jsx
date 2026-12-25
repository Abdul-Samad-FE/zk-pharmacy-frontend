import { zodResolver } from '@hookform/resolvers/zod'
import { App, Input } from 'antd'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { FormField } from '../../../components/common/Form'
import { optionalText } from '../../../utils/fields'
import { formatAmount } from '../../../utils/money'
import { useCancelPayment } from '../hooks/useInventory'
import { StockFormModal } from './StockFormModal'

const schema = z.object({ reason: optionalText(500).min(1, 'Say why this is cancelled') })

export function CancelPaymentModal({ payment, onClose }) {
  const { message } = App.useApp()
  const cancelPayment = useCancelPayment()
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { reason: '' } })

  return (
    <StockFormModal
      title={`Cancel payment of ${formatAmount(payment.amount)}`}
      okText="Cancel payment"
      cancelText="Go back"
      danger
      form={form}
      save={(values) => cancelPayment.mutateAsync({ id: payment.id, ...values })}
      onSaved={() => message.success('Payment cancelled')}
      onClose={onClose}
    >
      <p>The amount will be owed again. The payment stays in the records as cancelled.</p>
      <FormField control={form.control} name="reason" label="Why is this payment being cancelled?">
        {(field) => <Input.TextArea {...field} rows={2} autoFocus />}
      </FormField>
    </StockFormModal>
  )
}
