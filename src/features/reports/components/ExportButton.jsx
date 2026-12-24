import { App, Button } from 'antd'
import { Download } from 'lucide-react'
import { useState } from 'react'

import { pharmacyToday } from '../../../utils/dateTime'
import { downloadReport } from '../api/reportsApi'

/** Exports all rows that match `params`, not only the page on screen. */
export function ExportButton({ path, params }) {
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)

  const handleClick = async () => {
    setLoading(true)
    try {
      await downloadReport(path, params, `${path.split('/').at(-1)}-${pharmacyToday()}.csv`)
    } catch (error) {
      message.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button icon={<Download size={16} aria-hidden />} loading={loading} onClick={handleClick}>
      Export to Excel (CSV)
    </Button>
  )
}
