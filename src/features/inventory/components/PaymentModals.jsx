import { zodResolver } from '@hookform/resolvers/zod'
import { App, Button, Input } from 'antd'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { FormField } from '../../../components/common/Form'
import { AmountInput, FormColumns } from '../../../components/common/inputs'
import { amount, optionalText } from '../../../utils/fields'
import { formatAmount, toPaisa } from '../../../utils/money'
import { createRequestKeys } from '../../../utils/randomKey'
import { useCancelPayment, useRecordPayment } from '../hooks/useInventory'
import { isPaid } from '../purchases'
import { StockFormModal } from './StockFormModal'

const paymentSchema = (balance) =>
  z.object({
    amount: amount
      .refine((value) => toPaisa(value) > 0n, { message: 'Enter an amount above zero' })
      .refine((value) => !(toPaisa(value) > toPaisa(balance)), {
        message: `Only ${formatAmount(balance)} is left to pay`,
      }),
    note: optionalText(500),
  })

export function RecordPaymentModal({ movementId, balance, onClose }) {
  const { message } = App.useApp()
  const recordPayment = useRecordPayment()
  const [requestKeys] = useState(createRequestKeys)
  const form = useForm({
    resolver: zodResolver(paymentSchema(balance)),
    defaultValues: { amount: null, note: '' },
  })

  return (
    <StockFormModal
      title="Record payment"
      okText="Save payment"
      form={form}
      save={(values) =>
        recordPayment.mutateAsync({
          movementId,
          request_key: requestKeys.keyFor(values),
          ...values,
        })
      }
      onSaved={(details) =>
        message.success(
          isPaid(details)
            ? 'Payment saved. This stock is now paid in full'
            : `Payment saved. ${formatAmount(details.balance)} is left to pay`,
        )
      }
      onClose={onClose}
    >
      <FormColumns>
        <FormField
          control={form.control}
          name="amount"
          label="Amount paid"
          hint={
            <>
              {formatAmount(balance)} is left to pay.{' '}
              <Button
                type="link"
                size="small"
                onClick={() => form.setValue('amount', balance, { shouldValidate: true })}
              >
                Pay all of it
              </Button>
            </>
          }
        >
          {(field) => <AmountInput {...field} autoFocus />}
        </FormField>
      </FormColumns>
      <FormField control={form.control} name="note" label="Note (optional)">
        {(field) => <Input.TextArea {...field} rows={2} />}
      </FormField>
    </StockFormModal>
  )
}

const cancelSchema = z.object({
  reason: optionalText(500).min(1, 'Say why this is cancelled'),
})

export function CancelPaymentModal({ payment, onClose }) {
  const { message } = App.useApp()
  const cancelPayment = useCancelPayment()
  const form = useForm({ resolver: zodResolver(cancelSchema), defaultValues: { reason: '' } })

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
      <p>The amount will be owed again. The payment stays in the history as cancelled.</p>
      <FormField control={form.control} name="reason" label="Why is this payment being cancelled?">
        {(field) => <Input.TextArea {...field} rows={2} autoFocus />}
      </FormField>
    </StockFormModal>
  )
}
