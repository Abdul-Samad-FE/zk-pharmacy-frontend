import { Button, Modal } from 'antd'
import { Printer } from 'lucide-react'
import { useState } from 'react'
import styled from 'styled-components'

import { formatDateTime } from '../../../utils/dateTime'
import { formatAmount } from '../../../utils/money'
import { useAuth } from '../../auth/AuthContext'
import { PAYMENT_METHODS } from '../paymentMethods'
import { SECTIONS } from '../sections'
import { Receipt } from './Receipt'
import { ReturnModal } from './ReturnModal'

const Returns = styled.section`
  margin-top: 16px;

  h3 {
    margin: 0 0 4px;
    font-size: 14px;
  }

  ul {
    margin: 0;
    padding-left: 18px;
  }
`

/** A completed sale: receipt, returns and what can be done with it. */
export function SaleModal({ sale, title = 'Receipt', closeText = 'Close', onClose }) {
  const { can } = useAuth()
  const [returning, setReturning] = useState(false)
  const canReturn =
    can(`${SECTIONS[sale.section].permission}.return`) && sale.items.some((item) => item.returned_quantity < item.quantity)

  if (returning) {
    return <ReturnModal sale={sale} onClose={() => setReturning(false)} onReturned={onClose} />
  }
  return (
    <Modal
      open
      title={title}
      onCancel={onClose}
      styles={{ footer: { display: 'flex', justifyContent: 'flex-end' } }}
      footer={[
        canReturn && (
          <Button key="return" danger onClick={() => setReturning(true)}>
            Return items
          </Button>
        ),
        <Button
          key="print"
          icon={<Printer size={16} aria-hidden />}
          onClick={() => window.print()}
        >
          Print receipt
        </Button>,
        <Button key="close" type="primary" onClick={onClose}>
          {closeText}
        </Button>,
      ]}
    >
      <Receipt sale={sale} />
      {sale.returns.length > 0 && (
        <Returns className="no-print">
          <h3>Returns</h3>
          <ul>
            {sale.returns.map((entry) => (
              <li key={entry.id}>
                {formatDateTime(entry.occurred_at)}: {entry.units} units,{' '}
                {formatAmount(entry.refund_total)} back by{' '}
                {PAYMENT_METHODS[entry.refund_method].toLowerCase()}. {entry.reason} (
                {entry.user_name})
              </li>
            ))}
          </ul>
        </Returns>
      )}
    </Modal>
  )
}
