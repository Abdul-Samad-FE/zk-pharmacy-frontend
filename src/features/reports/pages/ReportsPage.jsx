import { Tabs } from 'antd'
import { useNavigate, useParams } from 'react-router'

import { PageHeader } from '../../../components/common/PageHeader'
import { NotFound } from '../../../components/feedback/NotFound'
import { ReportView } from '../components/ReportView'
import { REPORTS } from '../reports'

const tabs = Object.entries(REPORTS).map(([key, { label }]) => ({ key, label }))

export function ReportsPage() {
  const { report: name = tabs[0].key } = useParams()
  const navigate = useNavigate()
  if (!Object.hasOwn(REPORTS, name)) return <NotFound />

  const { label: _, ...report } = REPORTS[name]
  return (
    <>
      <PageHeader title="Reports" />
      <Tabs activeKey={name} items={tabs} onChange={(key) => navigate(`/reports/${key}`)} />
      <ReportView key={name} {...report} />
    </>
  )
}
