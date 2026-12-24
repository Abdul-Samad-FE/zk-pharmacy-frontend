import { zodResolver } from '@hookform/resolvers/zod'
import { App, Button, Input, InputNumber, Skeleton } from 'antd'
import { useForm } from 'react-hook-form'
import styled from 'styled-components'
import { z } from 'zod'

import { Form, FormField } from '../../../components/common/Form'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { useServerErrors } from '../../../hooks/useServerErrors'
import { useAuth } from '../../auth/AuthContext'
import { useSettings, useUpdateSettings } from '../hooks/useSettings'

const schema = z.object({
  business_name: z.string().trim().min(1, 'Enter a name').max(150, 'Name is too long'),
  near_expiry_days: z
    .number('Enter a number of days')
    .int('Enter whole days')
    .min(1, 'Use at least 1 day')
    .max(730, 'Use at most 730 days'),
})

const Narrow = styled.div`
  max-width: 480px;
`

const Facts = styled.dl`
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 4px 16px;
  margin: 0 0 20px;

  dt {
    color: ${({ theme }) => theme.color.textSecondary};
  }

  dd {
    margin: 0;
  }
`

function SettingsForm({ settings }) {
  const { can } = useAuth()
  const { message } = App.useApp()
  const update = useUpdateSettings()
  const canManage = can('settings.manage')
  const form = useForm({
    resolver: zodResolver(schema),
    values: {
      business_name: settings.business_name,
      near_expiry_days: settings.near_expiry_days,
    },
  })
  const { formError, run } = useServerErrors(form)

  const onSubmit = async (values) => {
    if (await run(() => update.mutateAsync(values))) message.success('Settings saved')
  }

  return (
    <Narrow>
      <Facts>
        <dt>Currency</dt>
        <dd>{settings.currency_code}</dd>
        <dt>Timezone</dt>
        <dd>{settings.timezone}</dd>
      </Facts>
      <Form onSubmit={form.handleSubmit(onSubmit)} error={formError}>
        <FormField
          control={form.control}
          name="business_name"
          label="Business name"
          hint="For future invoices and reports. It does not change the application name."
        >
          {(field) => <Input {...field} disabled={!canManage} />}
        </FormField>
        <FormField
          control={form.control}
          name="near_expiry_days"
          label="Near-expiry warning (days)"
          hint="Stock expiring within this many days will be flagged once inventory is added."
        >
          {(field) => <InputNumber {...field} min={1} max={730} disabled={!canManage} />}
        </FormField>
        {canManage && (
          <Button
            type="primary"
            htmlType="submit"
            disabled={!form.formState.isDirty}
            loading={form.formState.isSubmitting}
          >
            Save settings
          </Button>
        )}
      </Form>
    </Narrow>
  )
}

export function SettingsPage() {
  const settings = useSettings()
  return (
    <>
      <PageHeader title="Settings" />
      <Panel>
        {settings.isPending && <Skeleton active />}
        {settings.isError && <ErrorState error={settings.error} onRetry={settings.refetch} />}
        {settings.data && <SettingsForm settings={settings.data} />}
      </Panel>
    </>
  )
}
