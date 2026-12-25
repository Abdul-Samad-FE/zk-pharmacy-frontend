import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, App, Button, Input, Modal, Radio } from 'antd'
import { useForm } from 'react-hook-form'
import styled from 'styled-components'

import { Form, FormField } from '../../../components/common/Form'
import {
  AmountInput,
  DateInput,
  FormColumns,
  QuantityInput,
} from '../../../components/common/inputs'
import { useServerErrors } from '../../../hooks/useServerErrors'
import { emptyToNull } from '../../../utils/fields'
import { keepEnterInField } from '../../../utils/keyboard'
import { formatCount } from '../../../utils/numbers'
import { useAuth } from '../../auth/AuthContext'
import { useCreateProduct, useUpdateProduct } from '../hooks/useProducts'
import { PRODUCT_TYPES } from '../productOptions'
import { createSchema, editSchema } from '../productSchema'

const FORM_ID = 'product-form'

const StockNote = styled.div`
  margin-bottom: 16px;
`

const typeOptions = Object.entries(PRODUCT_TYPES).map(([value, label]) => ({ value, label }))

/**
 * Creates a product, or edits `product` when given. Mount it only while it is open.
 * `onAddStock` leaves the form for the one that adds stock.
 */
export function ProductFormModal({ product, onAddStock, onClose }) {
  const { can } = useAuth()
  const { message } = App.useApp()
  const create = useCreateProduct()
  const update = useUpdateProduct()
  const withStock = !product && can('inventory.manage')
  const form = useForm({
    resolver: zodResolver(product ? editSchema : createSchema),
    defaultValues: {
      name: product?.name ?? '',
      product_type: product?.product_type,
      product_code: product?.product_code ?? '',
      barcode: product?.barcode ?? '',
      purchase_price: product?.purchase_price ?? null,
      selling_price: product?.selling_price ?? null,
      minimum_stock: product?.minimum_stock ?? 0,
      description: product?.description ?? '',
      ...(!product && { opening_quantity: null, batch_number: '', expiry_date: null }),
    },
  })
  const { formError, run } = useServerErrors(form)

  const onSubmit = async (values) => {
    const body = emptyToNull(values)
    const saved = await run(() =>
      product ? update.mutateAsync({ id: product.id, ...body }) : create.mutateAsync(body),
    )
    if (saved) {
      message.success(product ? 'Product updated' : 'Product added')
      onClose()
    }
  }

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
        {product && (
          <StockNote>
            <Alert
              type="info"
              title={`${formatCount(product.stock_quantity)} units in stock. This form does not change the stock.`}
              action={
                product.is_active &&
                can('inventory.manage') && (
                  <Button size="small" onClick={onAddStock}>
                    Add stock
                  </Button>
                )
              }
            />
          </StockNote>
        )}
        <FormField control={form.control} name="name" label="Product name">
          {(field) => <Input {...field} autoFocus />}
        </FormField>
        <FormColumns>
          <FormField control={form.control} name="product_type" label="Product type">
            {(field) => <Radio.Group {...field} options={typeOptions} />}
          </FormField>
          <FormField
            control={form.control}
            name="minimum_stock"
            label="Warn me when stock falls to"
            hint="Only a warning limit, such as 20. It does not add stock."
          >
            {(field) => <QuantityInput {...field} />}
          </FormField>
          <FormField
            control={form.control}
            name="product_code"
            label="Product code"
            hint="Your own short code for this product, such as PAN-500."
          >
            {(field) => <Input {...field} />}
          </FormField>
          <FormField
            control={form.control}
            name="barcode"
            label="Barcode (optional)"
            hint="The number printed on the pack."
          >
            {(field) => <Input {...field} onKeyDown={keepEnterInField} />}
          </FormField>
          <FormField control={form.control} name="selling_price" label="Selling price">
            {(field) => <AmountInput {...field} />}
          </FormField>
          <FormField
            control={form.control}
            name="purchase_price"
            label="Purchase price (optional)"
          >
            {(field) => <AmountInput {...field} />}
          </FormField>
          {withStock && (
            <>
              <FormField
                control={form.control}
                name="opening_quantity"
                label="Quantity in stock now (optional)"
                hint="Only stock you already have. For a new purchase, save first, then use Add stock."
              >
                {(field) => <QuantityInput {...field} />}
              </FormField>
              <FormField
                control={form.control}
                name="expiry_date"
                label="Expiry date of this stock"
                hint="Needed when you enter a quantity."
              >
                {(field) => <DateInput {...field} />}
              </FormField>
              <FormField
                control={form.control}
                name="batch_number"
                label="Batch number (optional)"
              >
                {(field) => <Input {...field} onKeyDown={keepEnterInField} />}
              </FormField>
            </>
          )}
        </FormColumns>
        <FormField control={form.control} name="description" label="Description (optional)">
          {(field) => <Input.TextArea {...field} rows={2} />}
        </FormField>
      </Form>
    </Modal>
  )
}
