import { zodResolver } from '@hookform/resolvers/zod'
import { App, Button, Checkbox, Input, InputNumber, Skeleton } from 'antd'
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

const months = z.number('Enter a number of months').int('Enter whole months')

const schema = z
  .object({
    business_name: z.string().trim().min(1, 'Enter a name').max(150, 'Name is too long'),
    expiry_warning_months: months.min(2, 'Use at least 2').max(36, 'Use at most 36'),
    expiry_danger_months: months.min(1, 'Use at least 1').max(35, 'Use at most 35'),
    expiry_required_surgical: z.boolean(),
    expiry_required_other: z.boolean(),
  })
  .refine((values) => values.expiry_danger_months < values.expiry_warning_months, {
    path: ['expiry_danger_months'],
    message: 'Danger must be fewer months than warning',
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
      expiry_warning_months: settings.expiry_warning_months,
      expiry_danger_months: settings.expiry_danger_months,
      expiry_required_surgical: settings.expiry_required_surgical,
      expiry_required_other: settings.expiry_required_other,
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
          name="expiry_warning_months"
          label="Expiry warning (months)"
          hint="Stock expiring in fewer months than this is marked Warning."
        >
          {(field) => <InputNumber {...field} min={2} max={36} disabled={!canManage} />}
        </FormField>
        <FormField
          control={form.control}
          name="expiry_danger_months"
          label="Expiry danger (months)"
          hint="Stock expiring in fewer months than this is marked Danger."
        >
          {(field) => <InputNumber {...field} min={1} max={35} disabled={!canManage} />}
        </FormField>
        {[
          ['expiry_required_surgical', 'Surgical stock must have an expiry date'],
          ['expiry_required_other', 'Other stock must have an expiry date'],
        ].map(([name, label]) => (
          <FormField key={name} control={form.control} name={name}>
            {({ value, onChange, ...field }) => (
              <Checkbox
                {...field}
                checked={value}
                disabled={!canManage}
                onChange={(event) => onChange(event.target.checked)}
              >
                {label}
              </Checkbox>
            )}
          </FormField>
        ))}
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
