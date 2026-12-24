import { Breadcrumb } from 'antd'
import { Link, useMatches } from 'react-router'

export function Breadcrumbs() {
  const match = useMatches().at(-1)
  const { group, title } = match?.handle ?? {}
  if (!group) {
    return <Breadcrumb items={[{ title: title ?? '' }]} />
  }
  return (
    <Breadcrumb
      items={[
        { title: <Link to="/">Dashboard</Link> },
        { title: group },
        { title: typeof title === 'function' ? title(match.params) : title },
      ]}
    />
  )
}
