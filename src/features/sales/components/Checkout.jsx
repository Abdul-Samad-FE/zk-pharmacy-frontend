import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Input, Select } from 'antd'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import styled from 'styled-components'
import { z } from 'zod'

import { Form, FormField } from '../../../components/common/Form'
import { AmountInput, FormColumns } from '../../../components/common/inputs'
import { useServerErrors } from '../../../hooks/useServerErrors'
import { amount, emptyToNull, optionalText } from '../../../utils/fields'
import { keepEnterInField } from '../../../utils/keyboard'
import { formatAmount, fromPaisa, toPaisa } from '../../../utils/money'
import { createRequestKeys } from '../../../utils/randomKey'
import { useAuth } from '../../auth/AuthContext'
import { useCreateSale } from '../hooks/useSales'
import { paymentOptions } from '../paymentMethods'
import { subtotalOf } from '../saleMath'
import { SECTIONS } from '../sections'

const Sums = styled.dl`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 4px 16px;
  margin: 0 0 16px;
  font-variant-numeric: tabular-nums;

  dd {
    margin: 0;
    text-align: right;
  }

  .total {
    color: ${({ theme }) => theme.color.navy};
    font-size: 22px;
    font-weight: 600;
  }
`

const EMPTY = { discount: null, payment_method: 'cash', amount_received: null, customer_name: '' }

const schemaFor = (subtotal) =>
  z
    .object({
      discount: amount,
      payment_method: z.string(),
      amount_received: amount,
      customer_name: optionalText(150),
    })
    .superRefine((values, context) => {
      const discount = toPaisa(values.discount) ?? 0n
      const received = toPaisa(values.amount_received)
      if (discount > subtotal) {
        context.addIssue({
          code: 'custom',
          path: ['discount'],
          message: 'The discount is more than the sale',
        })
      } else if (
        values.payment_method === 'cash' &&
        received !== null &&
        received < subtotal - discount
      ) {
        context.addIssue({
          code: 'custom',
          path: ['amount_received'],
          message: 'This is less than the total',
        })
      }
    })

/** Payment for the cart. `onRefused` runs when prices or stock are not as shown. */
export function Checkout({ section, lines, onSold, onRefused }) {
  const { can } = useAuth()
  const { permission, customer, completeText } = SECTIONS[section]
  const createSale = useCreateSale()
  const subtotal = subtotalOf(lines)
  const form = useForm({ resolver: zodResolver(schemaFor(subtotal)), defaultValues: EMPTY })
  const { formError, run } = useServerErrors(form)
  const values = useWatch({ control: form.control })
  const [requestKeys] = useState(createRequestKeys)

  const discount = toPaisa(values.discount) ?? 0n
  const total = subtotal > discount ? subtotal - discount : 0n
  const isCash = values.payment_method === 'cash'
  const received = isCash ? toPaisa(values.amount_received) : null
  const ready = lines.length > 0 && lines.every((line) => line.quantity > 0)

  const onSubmit = async (entered) => {
    const body = {
      ...emptyToNull(entered),
      amount_received: isCash ? entered.amount_received || null : null,
      discount: fromPaisa(discount),
      expected_total: fromPaisa(total),
      items: lines.map(({ product, quantity }) => ({ product_id: product.id, quantity })),
    }
    let sale
    const saved = await run(async () => {
      try {
        sale = await createSale.mutateAsync({
          section,
          ...body,
          request_key: requestKeys.keyFor(body),
        })
      } catch (error) {
        if (error.status === 409) onRefused()
        throw error
      }
    })
    if (saved) {
      requestKeys.done()
      form.reset(EMPTY)
      onSold(sale)
    }
  }

  return (
    <Form onSubmit={form.handleSubmit(onSubmit)} error={formError}>
      <FormColumns>
        <FormField control={form.control} name="payment_method" label="Payment">
          {(field) => <Select {...field} options={paymentOptions} />}
        </FormField>
        {isCash && (
          <FormField control={form.control} name="amount_received" label="Cash received (optional)">
            {(field) => <AmountInput {...field} onKeyDown={keepEnterInField} />}
          </FormField>
        )}
        {can(`${permission}.discount`) && (
          <FormField control={form.control} name="discount" label="Discount (optional)">
            {(field) => <AmountInput {...field} onKeyDown={keepEnterInField} />}
          </FormField>
        )}
        <FormField control={form.control} name="customer_name" label={`${customer} (optional)`}>
          {(field) => <Input {...field} onKeyDown={keepEnterInField} />}
        </FormField>
      </FormColumns>
      <Sums>
        {discount > 0n && (
          <>
            <dt>Before discount</dt>
            <dd>{formatAmount(fromPaisa(subtotal))}</dd>
          </>
        )}
        <dt className="total">Total</dt>
        <dd className="total">{formatAmount(fromPaisa(total))}</dd>
        {received !== null && received >= total && (
          <>
            <dt>Change to give</dt>
            <dd>{formatAmount(fromPaisa(received - total))}</dd>
          </>
        )}
      </Sums>
      <Button
        block
        type="primary"
        size="large"
        htmlType="submit"
        disabled={!ready}
        loading={form.formState.isSubmitting}
      >
        {completeText}
      </Button>
    </Form>
  )
}
