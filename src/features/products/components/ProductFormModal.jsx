import { zodResolver } from '@hookform/resolvers/zod'
import { App, DatePicker, Input, InputNumber, Modal, Radio } from 'antd'
import dayjs from 'dayjs'
import { useForm } from 'react-hook-form'
import styled from 'styled-components'

import { Form, FormField } from '../../../components/common/Form'
import { useServerErrors } from '../../../hooks/useServerErrors'
import { useCreateProduct, useUpdateProduct } from '../hooks/useProducts'
import { PRODUCT_TYPES } from '../productOptions'
import { productSchema } from '../productSchema'

const FORM_ID = 'product-form'

const Columns = styled.div`
  display: grid;
  column-gap: 16px;

  ${({ theme }) => theme.desktop} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .ant-picker,
  .ant-input-number {
    width: 100%;
  }
`

// Enter confirms a typed date, and barcode scanners send it after each code. Neither
// should save a form that may not be finished.
const keepEnterInField = (event) => {
  if (event.key === 'Enter') event.preventDefault()
}

const typeOptions = Object.entries(PRODUCT_TYPES).map(([value, label]) => ({ value, label }))

/** Creates a product, or edits `product` when given. Mount it only while it is open. */
export function ProductFormModal({ product, onClose }) {
  const { message } = App.useApp()
  const create = useCreateProduct()
  const update = useUpdateProduct()
  const form = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? '',
      product_type: product?.product_type,
      sku: product?.sku ?? '',
      barcode: product?.barcode ?? '',
      expiry_date: product?.expiry_date ?? null,
      purchase_price: product?.purchase_price ?? null,
      selling_price: product?.selling_price ?? null,
      minimum_stock: product?.minimum_stock ?? 0,
      description: product?.description ?? '',
    },
  })
  const { formError, run } = useServerErrors(form)

  const onSubmit = async (values) => {
    const body = {
      ...values,
      barcode: values.barcode || null,
      purchase_price: values.purchase_price || null,
      description: values.description || null,
    }
    const saved = await run(() =>
      product ? update.mutateAsync({ id: product.id, ...body }) : create.mutateAsync(body),
    )
    if (saved) {
      message.success(product ? 'Product updated' : 'Product added')
      onClose()
    }
  }

  const amountInput = (field) => (
    <InputNumber {...field} stringMode min="0" precision={2} controls={false} prefix="Rs" />
  )

  return (
    <Modal
      open
      width={640}
      title={product ? `Edit ${product.name}` : 'New product'}
      okText={product ? 'Save changes' : 'Add product'}
      okButtonProps={{ htmlType: 'submit', form: FORM_ID }}
      confirmLoading={form.formState.isSubmitting}
      onCancel={onClose}
      mask={{ closable: false }}
    >
      <Form id={FORM_ID} onSubmit={form.handleSubmit(onSubmit)} error={formError}>
        <FormField control={form.control} name="name" label="Product name">
          {(field) => <Input {...field} autoFocus />}
        </FormField>
        <Columns>
          <FormField control={form.control} name="product_type" label="Product type">
            {(field) => <Radio.Group {...field} options={typeOptions} />}
          </FormField>
          <FormField
            control={form.control}
            name="expiry_date"
            label="Expiry date"
            hint="Leave empty only if the product never expires."
          >
            {({ value, onChange, ...field }) => (
              <DatePicker
                {...field}
                format="DD MMM YYYY"
                onKeyDown={keepEnterInField}
                value={value ? dayjs(value) : null}
                onChange={(date) => onChange(date ? date.format('YYYY-MM-DD') : null)}
              />
            )}
          </FormField>
          <FormField control={form.control} name="sku" label="SKU">
            {(field) => <Input {...field} />}
          </FormField>
          <FormField control={form.control} name="barcode" label="Barcode (optional)">
            {(field) => <Input {...field} onKeyDown={keepEnterInField} />}
          </FormField>
          <FormField control={form.control} name="selling_price" label="Selling price">
            {amountInput}
          </FormField>
          <FormField
            control={form.control}
            name="purchase_price"
            label="Purchase price (optional)"
          >
            {amountInput}
          </FormField>
          <FormField control={form.control} name="minimum_stock" label="Minimum stock level">
            {(field) => <InputNumber {...field} min={0} precision={0} />}
          </FormField>
        </Columns>
        <FormField control={form.control} name="description" label="Description (optional)">
          {(field) => <Input.TextArea {...field} rows={2} />}
        </FormField>
      </Form>
    </Modal>
  )
}
