import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, App, Button, Input, Modal } from 'antd'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import styled from 'styled-components'
import { z } from 'zod'

import { FormField } from '../../../components/common/Form'
import { AmountInput, FormColumns } from '../../../components/common/inputs'
import { SummaryStrip } from '../../../components/common/SummaryStrip'
import { formatDateTime } from '../../../utils/dateTime'
import { amount, optionalText, personName } from '../../../utils/fields'
import { formatAmount, toPaisa } from '../../../utils/money'
import { formatCount } from '../../../utils/numbers'
import { createRequestKeys } from '../../../utils/randomKey'
import { useAuth } from '../../auth/AuthContext'
import { useRecordPayment } from '../hooks/useInventory'
import { batchName } from '../movementKinds'
import { isPaid, vendorName } from '../purchases'
import { StockFormModal } from './StockFormModal'

const WIDTH = 640

const About = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 16px;
  margin-bottom: 12px;
`

const paymentSchema = (balance) =>
  z.object({
    amount: amount
      .refine((value) => toPaisa(value) > 0n, { message: 'Enter an amount above zero' })
      .refine((value) => !(toPaisa(value) > toPaisa(balance)), {
        message: `Only ${formatAmount(balance)} is left to pay`,
      }),
    received_by: personName,
    note: optionalText(500),
  })

/** What the stock cost and what was paid, with the way to its payment records. */
function PurchaseSummary({ movement, onClose }) {
  const { purchase, purchase_type: type } = movement
  return (
    <>
      <About>
        <span>
          {formatCount(movement.quantity)} units at {formatAmount(movement.unit_cost)} each,{' '}
          {batchName(movement)}, {formatDateTime(movement.occurred_at)}
          <br />
          Vendor: {vendorName(movement.vendor)}
        </span>
        {type === 'credit' && (
          <Link
            to={`/inventory/movements?group=payments&movement_id=${movement.id}`}
            onClick={onClose}
          >
            Payment records
          </Link>
        )}
      </About>
      <SummaryStrip
        columns={2}
        figures={[
          { label: 'Total Stock Cost', value: formatAmount(purchase.total_cost) },
          { label: 'Initial Payment', value: formatAmount(purchase.initial_payment) },
          { label: 'Total Paid', value: formatAmount(purchase.paid) },
          { label: 'Outstanding Balance', value: formatAmount(purchase.balance) },
        ]}
      />
    </>
  )
}

function RecordPayment({ movement, onClose }) {
  const { message } = App.useApp()
  const recordPayment = useRecordPayment()
  const [requestKeys] = useState(createRequestKeys)
  const { balance } = movement.purchase
  const form = useForm({
    resolver: zodResolver(paymentSchema(balance)),
    defaultValues: { amount: null, received_by: '', note: '' },
  })

  return (
    <StockFormModal
      width={WIDTH}
      title={`Payment: ${movement.product.name}`}
      okText="Save payment"
      form={form}
      save={(values) =>
        recordPayment.mutateAsync({
          movementId: movement.id,
          request_key: requestKeys.keyFor(values),
          ...values,
        })
      }
      onSaved={(purchase) =>
        message.success(
          isPaid(purchase)
            ? 'Payment saved. This stock is now paid in full'
            : `Payment saved. ${formatAmount(purchase.balance)} is left to pay`,
        )
      }
      onClose={onClose}
    >
      <PurchaseSummary movement={movement} onClose={onClose} />
      <FormColumns>
        <FormField
          control={form.control}
          name="amount"
          label="Amount paid"
          hint={
            <Button
              type="link"
              size="small"
              onClick={() => form.setValue('amount', balance, { shouldValidate: true })}
            >
              Pay all of it
            </Button>
          }
        >
          {(field) => <AmountInput {...field} autoFocus />}
        </FormField>
        <FormField
          control={form.control}
          name="received_by"
          label="Received by"
          hint="Name of the person who takes the money."
        >
          {(field) => <Input {...field} />}
        </FormField>
      </FormColumns>
      <FormField control={form.control} name="note" label="Note (optional)">
        {(field) => <Input.TextArea {...field} rows={2} />}
      </FormField>
    </StockFormModal>
  )
}

/** Opened from a stock entry. Takes a payment if one is due and the user may record it. */
export function PaymentModal({ movement, onClose }) {
  const { can } = useAuth()
  const { purchase, purchase_type: type, reversed_by_id: cancelled } = movement
  const isDue = type === 'credit' && !cancelled && !isPaid(purchase)
  if (isDue && can('inventory.manage')) {
    return <RecordPayment movement={movement} onClose={onClose} />
  }
  return (
    <Modal
      open
      width={WIDTH}
      title={`Payment: ${movement.product.name}`}
      footer={<Button onClick={onClose}>Close</Button>}
      onCancel={onClose}
    >
      <PurchaseSummary movement={movement} onClose={onClose} />
      {cancelled ? (
        <Alert
          type="info"
          title="This stock entry was cancelled. Its cost and payments no longer count."
        />
      ) : (
        !isDue && <Alert type="success" title="Paid in full" />
      )}
    </Modal>
  )
}
