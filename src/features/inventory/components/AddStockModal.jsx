import { zodResolver } from '@hookform/resolvers/zod'
import { App } from 'antd'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { amount } from '../../../utils/fields'
import { useAddStock } from '../hooks/useInventory'
import { EMPTY_STOCK, stockFields, withPurchaseRules } from '../stockSchema'
import { StockFields } from './StockFields'
import { StockFormModal } from './StockFormModal'

const schema = withPurchaseRules(z.object({ ...stockFields, unit_cost: amount }), 'unit_cost')

export function AddStockModal({ product, onClose }) {
  const { message } = App.useApp()
  const addStock = useAddStock()
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { ...EMPTY_STOCK, unit_cost: product.purchase_price },
  })

  return (
    <StockFormModal
      width={640}
      title={`Add stock: ${product.name}`}
      okText="Add stock"
      form={form}
      save={(values) => addStock.mutateAsync({ product_id: product.id, ...values })}
      onSaved={([movement]) => message.success(`${movement.quantity} units added`)}
      onClose={onClose}
    >
      <StockFields
        control={form.control}
        kinds={['received', 'opening', 'returned']}
        costField="unit_cost"
        showCost
        autoFocus
      />
    </StockFormModal>
  )
}
