import { Button, Result } from 'antd'

/** Last resort when a page crashes while rendering. */
export function RouteError() {
  return (
    <Result
      status="error"
      title="This page could not be displayed"
      subTitle="Reload to try again. If it keeps happening, contact your administrator."
      extra={
        <Button type="primary" onClick={() => window.location.reload()}>
          Reload page
        </Button>
      }
    />
  )
}
