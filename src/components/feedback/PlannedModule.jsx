import { Tag } from 'antd'
import styled from 'styled-components'

import { PageHeader } from '../common/PageHeader'
import { Panel } from '../common/Panel'

const List = styled.ul`
  margin: 8px 0 0;
  padding-left: 20px;
`

/** Honest placeholder: says what a screen will do and that it does nothing yet. */
export function PlannedModule({ title, phase, features = [], comingSoon = false }) {
  return (
    <>
      <PageHeader title={title} extra={<Tag>{comingSoon ? 'Coming soon' : 'Not built yet'}</Tag>} />
      <Panel>
        {comingSoon ? (
          `${title} will be added in a future release. No sales can be recorded in this version.`
        ) : (
          <>
            This screen is planned for {phase} of development. It will include:
            <List>
              {features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </List>
          </>
        )}
      </Panel>
    </>
  )
}
