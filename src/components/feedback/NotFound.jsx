import { Link } from 'react-router'

import { PageHeader } from '../common/PageHeader'
import { Panel } from '../common/Panel'

export function NotFound() {
  return (
    <>
      <PageHeader title="Page not found" />
      <Panel>
        There is nothing at this address. <Link to="/">Go to the dashboard</Link>
      </Panel>
    </>
  )
}
