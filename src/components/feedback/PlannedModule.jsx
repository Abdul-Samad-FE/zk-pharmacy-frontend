import { Tag } from 'antd'

import { PageHeader } from '../common/PageHeader'
import { Panel } from '../common/Panel'

/** Honest placeholder for a module that does not exist yet. */
export function PlannedModule({ title }) {
  return (
    <>
      <PageHeader title={title} extra={<Tag>Coming soon</Tag>} />
      <Panel>
        {title} will be added in a future release. No sales can be recorded in this version.
      </Panel>
    </>
  )
}
