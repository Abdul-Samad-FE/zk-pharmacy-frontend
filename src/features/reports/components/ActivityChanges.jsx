import styled from 'styled-components'

import { changesOf } from '../activityText'

const List = styled.ul`
  margin: 0;
  padding-left: 18px;
  overflow-wrap: anywhere;
  white-space: normal;
`

export function ActivityChanges({ entry }) {
  return (
    <List>
      {changesOf(entry).map(({ field, before, after }) => (
        <li key={field}>
          {field}: {before !== undefined && `${before} → `}
          {after}
        </li>
      ))}
    </List>
  )
}
