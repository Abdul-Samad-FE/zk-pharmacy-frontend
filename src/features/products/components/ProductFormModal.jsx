import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, App, Button, Input, Modal, Radio } from 'antd'
import { useForm } from 'react-hook-form'
import styled from 'styled-components'

import { Form, FormField } from '../../../components/common/Form'
import { AmountInput, FormColumns, QuantityInput } from '../../../components/common/inputs'
import { useServerErrors } from '../../../hooks/useServerErrors'
import { emptyToNull } from '../../../utils/fields'
import { keepEnterInField } from '../../../utils/keyboard'
import { formatCount } from '../../../utils/numbers'
import { useAuth } from '../../auth/AuthContext'
import { StockFields } from '../../inventory/components/StockFields'
import { EMPTY_STOCK, stockFields } from '../../inventory/stockSchema'
import { useCreateProduct, useUpdateProduct } from '../hooks/useProducts'
import { PRODUCT_TYPES } from '../productOptions'
import { createSchema, createWithStockSchema, editSchema } from '../productSchema'

const FORM_ID = 'product-form'

const StockNote = styled.div`
  margin-bottom: 16px;
`

const StockTitle = styled.h3`
  margin: 0 0 12px;
  padding-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.color.border};
  color: ${({ theme }) => theme.color.navy};
  font-size: 15px;
`

// The server names the cost after the stock entry, where it is the same as this price.
const ALIASES = { unit_cost: 'purchase_price' }

/** The API takes the first stock as one part of the product. */
function toRequest(values) {
  const entries = Object.entries(values)
  const isStock = ([field]) => field in stockFields
  return {
    ...Object.fromEntries(entries.filter((entry) => !isStock(entry))),
    stock: Object.fromEntries(entries.filter(isStock)),
  }
}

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
  const newSchema = withStock ? createWithStockSchema : createSchema
  const form = useForm({
    resolver: zodResolver(product ? editSchema : newSchema),
    defaultValues: {
      name: product?.name ?? '',
      product_type: product?.product_type,
      product_code: product?.product_code ?? '',
      barcode: product?.barcode ?? '',
      purchase_price: product?.purchase_price ?? null,
      selling_price: product?.selling_price ?? null,
      minimum_stock: product?.minimum_stock ?? 0,
      description: product?.description ?? '',
      ...(withStock && EMPTY_STOCK),
    },
  })
  const { formError, run } = useServerErrors(form, ALIASES)

  const onSubmit = async (values) => {
    const body = emptyToNull(values)
    const saved = await run(() =>
      product
        ? update.mutateAsync({ id: product.id, ...body })
        : create.mutateAsync(withStock ? toRequest(body) : body),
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
          <FormField
            control={form.control}
            name="purchase_price"
            label={product ? 'Purchase price (optional)' : 'Purchase price'}
            hint="What one unit costs you."
          >
            {(field) => <AmountInput {...field} />}
          </FormField>
          <FormField
            control={form.control}
            name="selling_price"
            label="Selling price"
            hint="What the customer pays for one unit."
          >
            {(field) => <AmountInput {...field} />}
          </FormField>
        </FormColumns>
        <FormField control={form.control} name="description" label="Description (optional)">
          {(field) => <Input.TextArea {...field} rows={2} />}
        </FormField>
        {withStock && (
          <section aria-labelledby="first-stock">
            <StockTitle id="first-stock">Stock details</StockTitle>
            <StockFields
              control={form.control}
              kinds={['received', 'opening']}
              costField="purchase_price"
            />
          </section>
        )}
      </Form>
    </Modal>
  )
}
