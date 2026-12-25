import { Alert, Button, Drawer, Skeleton, Space, Table, Tag } from 'antd'
import { useState } from 'react'
import styled from 'styled-components'

import { SummaryStrip } from '../../../components/common/SummaryStrip'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { formatDateTime } from '../../../utils/dateTime'
import { formatAmount } from '../../../utils/money'
import { formatCount } from '../../../utils/numbers'
import { useAuth } from '../../auth/AuthContext'
import { usePayments } from '../hooks/useInventory'
import { batchName } from '../movementKinds'
import { isPaid } from '../purchases'
import { CancelPaymentModal, RecordPaymentModal } from './PaymentModals'
import { PurchaseTag } from './PurchaseTag'

const Heading = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
`

const Notice = styled.div`
  margin-bottom: 16px;
`

function Details({ details, onPay, onCancel }) {
  const { can } = useAuth()
  const isOpen = details.purchase_type === 'credit' && !details.is_cancelled
  const canCancel = isOpen && can('stock_adjustments.reverse')

  const columns = [
    { title: 'Date', dataIndex: 'occurred_at', render: formatDateTime },
    {
      title: 'Amount',
      dataIndex: 'amount',
      align: 'right',
      render: (amount, { cancelled_at: cancelled }) =>
        cancelled ? <del>{formatAmount(amount)}</del> : formatAmount(amount),
    },
    { title: 'By', dataIndex: 'user_name' },
    {
      title: 'Note',
      key: 'note',
      render: (_, payment) =>
        payment.cancelled_at
          ? `Cancelled by ${payment.cancelled_by}, ${formatDateTime(payment.cancelled_at)}: ${payment.cancel_reason}`
          : (payment.note ?? (payment.is_initial ? 'Paid when received' : '–')),
    },
    ...(canCancel
      ? [
          {
            title: 'Actions',
            key: 'actions',
            render: (_, payment) =>
              payment.cancelled_at ? (
                <Tag>Cancelled</Tag>
              ) : (
                <Button size="small" danger onClick={() => onCancel(payment)}>
                  Cancel payment
                </Button>
              ),
          },
        ]
      : []),
  ]

  return (
    <>
      {details.is_cancelled && (
        <Notice>
          <Alert
            type="info"
            title="This stock entry was cancelled. Its cost and payments no longer count."
          />
        </Notice>
      )}
      <SummaryStrip
        columns={4}
        figures={[
          { label: 'Total Stock Cost', value: formatAmount(details.total_cost) },
          { label: 'Initial Payment', value: formatAmount(details.initial_payment) },
          { label: 'Total Paid', value: formatAmount(details.paid) },
          { label: 'Outstanding Balance', value: formatAmount(details.balance) },
        ]}
      />
      <Heading>
        <strong>Payment history</strong>
        {isOpen &&
          (isPaid(details) ? (
            <Tag color="success">Paid in full</Tag>
          ) : (
            can('inventory.manage') && (
              <Button type="primary" onClick={onPay}>
                Record payment
              </Button>
            )
          ))}
      </Heading>
      <Table
        size="small"
        rowKey="id"
        columns={columns}
        dataSource={details.payments}
        scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 20, hideOnSinglePage: true, showSizeChanger: false }}
        locale={{ emptyText: <EmptyState title="No payments yet" /> }}
      />
    </>
  )
}

/** What one stock entry cost, what was paid for it and what is still owed. */
export function PaymentsDrawer({ movement, onClose }) {
  const payments = usePayments(movement.id)
  const [isPaying, setIsPaying] = useState(false)
  const [cancelling, setCancelling] = useState(null)

  return (
    <Drawer
      open
      size="large"
      title={
        <Space size={8} wrap>
          {`Payments: ${movement.product.name}`}
          <PurchaseTag type={movement.purchase_type} />
        </Space>
      }
      onClose={onClose}
    >
      <p>
        {formatCount(movement.quantity)} units at {formatAmount(movement.unit_cost)} each,{' '}
        {batchName(movement)}, received {formatDateTime(movement.occurred_at)}
        {movement.reference && `, reference ${movement.reference}`}
      </p>
      {payments.isPending ? (
        <Skeleton active />
      ) : payments.isError ? (
        <ErrorState error={payments.error} onRetry={payments.refetch} />
      ) : (
        <Details
          details={payments.data}
          onPay={() => setIsPaying(true)}
          onCancel={setCancelling}
        />
      )}
      {isPaying && (
        <RecordPaymentModal
          movementId={movement.id}
          balance={payments.data.balance}
          onClose={() => setIsPaying(false)}
        />
      )}
      {cancelling && (
        <CancelPaymentModal payment={cancelling} onClose={() => setCancelling(null)} />
      )}
    </Drawer>
  )
}
