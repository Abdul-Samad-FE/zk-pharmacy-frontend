import { Input, Radio, Select } from 'antd'
import { useWatch } from 'react-hook-form'
import styled from 'styled-components'

import { FormField } from '../../../components/common/Form'
import {
  AmountInput,
  DateInput,
  FormColumns,
  QuantityInput,
} from '../../../components/common/inputs'
import { keepEnterInField } from '../../../utils/keyboard'
import { formatAmount, toPaisa } from '../../../utils/money'
import { VendorSelect } from '../../vendors/components/VendorSelect'
import { kindOptions } from '../movementKinds'
import { PURCHASE_TYPES, rupees, totalCost } from '../purchases'

const Totals = styled.p`
  display: flex;
  flex-wrap: wrap;
  gap: 4px 24px;
`

const purchaseOptions = Object.entries(PURCHASE_TYPES).map(([value, { label, hint }]) => ({
  value,
  label: `${label}: ${hint.toLowerCase()}`,
}))

/**
 * Everything about stock that comes in, for a form with `stockFields`. `costField` names the
 * field with the cost of one unit. It is shown here unless the form has it elsewhere.
 */
export function StockFields({ control, kinds, costField, showCost = false, autoFocus = false }) {
  const [kind, purchaseType, units, unitCost, paidNow] = useWatch({
    control,
    name: ['kind', 'purchase_type', 'quantity', costField, 'initial_payment'],
  })
  const isPurchase = kind === 'received'
  const isCredit = isPurchase && purchaseType === 'credit'
  const cost = totalCost(units, unitCost)
  const left = cost === null ? null : cost - (toPaisa(paidNow) ?? 0n)

  return (
    <>
      <FormColumns>
        <FormField control={control} name="quantity" label="Quantity">
          {(field) => <QuantityInput {...field} autoFocus={autoFocus} />}
        </FormField>
        <FormField control={control} name="kind" label="Reason">
          {(field) => <Select {...field} options={kindOptions(...kinds)} />}
        </FormField>
        <FormField control={control} name="expiry_date" label="Expiry date">
          {(field) => <DateInput {...field} />}
        </FormField>
        <FormField control={control} name="batch_number" label="Batch number (optional)">
          {(field) => <Input {...field} onKeyDown={keepEnterInField} />}
        </FormField>
        <FormField
          control={control}
          name="manufacturing_date"
          label="Manufacturing date (optional)"
        >
          {(field) => <DateInput {...field} />}
        </FormField>
        {showCost && (
          <FormField
            control={control}
            name={costField}
            label={isPurchase ? 'Cost per unit' : 'Cost per unit (optional)'}
          >
            {(field) => <AmountInput {...field} />}
          </FormField>
        )}
      </FormColumns>
      {isPurchase && (
        <>
          <FormField control={control} name="vendor_id" label="Vendor">
            {(field) => <VendorSelect {...field} />}
          </FormField>
          <FormField control={control} name="purchase_type" label="How is this stock paid for?">
            {({ id, ...field }) => <Radio.Group {...field} id={id} options={purchaseOptions} />}
          </FormField>
          {isCredit && (
            <FormColumns>
              <FormField
                control={control}
                name="initial_payment"
                label="Paid now (optional)"
                hint="Leave empty if nothing is paid yet. Record later payments in Stock Movements."
              >
                {(field) => <AmountInput {...field} />}
              </FormField>
              <FormField
                control={control}
                name="payment_received_by"
                label="Received by"
                hint="Name of the person who takes the money."
              >
                {(field) => <Input {...field} disabled={!(toPaisa(paidNow) > 0n)} />}
              </FormField>
            </FormColumns>
          )}
          {cost !== null && (
            <Totals aria-live="polite">
              <span>
                Total stock cost: <strong>{formatAmount(rupees(cost))}</strong>
              </span>
              {isCredit && left >= 0n && (
                <span>
                  Left to pay: <strong>{formatAmount(rupees(left))}</strong>
                </span>
              )}
            </Totals>
          )}
        </>
      )}
      <FormField control={control} name="reference" label="Reference (optional)">
        {(field) => <Input {...field} />}
      </FormField>
      <FormField control={control} name="note" label="Note (optional)">
        {(field) => <Input.TextArea {...field} rows={2} />}
      </FormField>
    </>
  )
}
