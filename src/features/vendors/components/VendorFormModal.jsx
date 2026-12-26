import { zodResolver } from '@hookform/resolvers/zod'
import { App, Input, Modal } from 'antd'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Form, FormField } from '../../../components/common/Form'
import { useServerErrors } from '../../../hooks/useServerErrors'
import { optionalText } from '../../../utils/fields'
import { useCreateVendor, useUpdateVendor } from '../hooks/useVendors'

const FORM_ID = 'vendor-form'

// Not "name", because this form can be open on top of the product form.
const schema = z.object({
  vendor_name: optionalText(150).min(1, 'Enter the vendor name'),
  vendor_address: optionalText(300),
})
const ALIASES = { name: 'vendor_name', address: 'vendor_address' }

/** Creates a vendor, or edits `vendor` when given. Mount it only while it is open. */
export function VendorFormModal({ vendor, onSaved, onClose }) {
  const { message } = App.useApp()
  const create = useCreateVendor()
  const update = useUpdateVendor()
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { vendor_name: vendor?.name ?? '', vendor_address: vendor?.address ?? '' },
  })
  const { formError, run } = useServerErrors(form, ALIASES)

  const onSubmit = async (values) => {
    const body = { name: values.vendor_name, address: values.vendor_address || null }
    let result
    const saved = await run(async () => {
      result = await (vendor
        ? update.mutateAsync({ id: vendor.id, ...body })
        : create.mutateAsync(body))
    })
    if (saved) {
      message.success(vendor ? 'Vendor updated' : 'Vendor added')
      onSaved?.(result)
      onClose()
    }
  }

  return (
    <Modal
      open
      title={vendor ? `Edit ${vendor.name}` : 'New vendor'}
      okText={vendor ? 'Save changes' : 'Save vendor'}
      okButtonProps={{ htmlType: 'submit', form: FORM_ID }}
      confirmLoading={form.formState.isSubmitting}
      onCancel={onClose}
      mask={{ closable: false }}
    >
      <Form id={FORM_ID} onSubmit={form.handleSubmit(onSubmit)} error={formError}>
        <FormField control={form.control} name="vendor_name" label="Vendor name">
          {(field) => <Input {...field} autoComplete="off" autoFocus />}
        </FormField>
        <FormField control={form.control} name="vendor_address" label="Address (optional)">
          {(field) => <Input.TextArea {...field} rows={2} />}
        </FormField>
      </Form>
    </Modal>
  )
}
