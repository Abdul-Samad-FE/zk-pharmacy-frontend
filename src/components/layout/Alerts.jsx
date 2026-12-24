import { Badge, Button, Popover } from 'antd'
import { Bell } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import styled from 'styled-components'

import { useSummary } from '../../features/dashboard/hooks/useSummary'
import { EmptyState } from '../feedback/EmptyState'

const List = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;

  a {
    display: block;
    padding: 6px 0;
  }
`

const products = (count) => (count === 1 ? '1 product' : `${count} products`)

const ALERTS = [
  ['expired', (n) => `${products(n)} with expired stock`, 'expiry_status=expired'],
  ['expiry_danger', (n) => `${products(n)} in expiry danger`, 'expiry_status=danger'],
  ['expiry_warning', (n) => `${products(n)} with an expiry warning`, 'expiry_status=warning'],
  ['low_stock', (n) => `${products(n)} low or out of stock`, 'stock_level=low_or_out'],
]

/** Bell in the top bar. Mount it only for users who may view the dashboard and stock. */
export function Alerts() {
  const [open, setOpen] = useState(false)
  const summary = useSummary()
  const alerts = ALERTS.filter(([key]) => summary.data?.[key] > 0)
  const emptyTitle = summary.isError ? 'Alerts could not be loaded' : 'Nothing needs attention'

  return (
    <Popover
      trigger="click"
      placement="bottomRight"
      title="Alerts"
      open={open}
      onOpenChange={setOpen}
      content={
        alerts.length === 0 ? (
          <EmptyState title={emptyTitle} />
        ) : (
          <List>
            {alerts.map(([key, text, query]) => (
              <li key={key}>
                <Link to={`/inventory/stock?${query}`} onClick={() => setOpen(false)}>
                  {text(summary.data[key])}
                </Link>
              </li>
            ))}
          </List>
        )
      }
    >
      <Button
        type="text"
        aria-label={alerts.length > 0 ? 'Alerts, some need attention' : 'Alerts'}
        icon={
          <Badge dot={alerts.length > 0}>
            <Bell size={18} />
          </Badge>
        }
      />
    </Popover>
  )
}
