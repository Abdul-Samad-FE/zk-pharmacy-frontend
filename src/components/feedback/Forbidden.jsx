import { PageHeader } from '../common/PageHeader'
import { Panel } from '../common/Panel'

export function Forbidden() {
  return (
    <>
      <PageHeader title="No access" />
      <Panel>
        Your role does not include this page. Ask an administrator if you need it.
      </Panel>
    </>
  )
}
