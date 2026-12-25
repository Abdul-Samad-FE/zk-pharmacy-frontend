import { useQueryClient } from '@tanstack/react-query'
import { App } from 'antd'
import { useState } from 'react'
import styled from 'styled-components'

import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { CartLines } from '../components/CartLines'
import { Checkout } from '../components/Checkout'
import { ProductPicker } from '../components/ProductPicker'
import { SaleModal } from '../components/SaleModal'
import { sellableQuery } from '../hooks/useSales'
import { SECTIONS } from '../sections'

const Columns = styled.div`
  display: grid;
  gap: 16px;
  align-items: start;

  ${({ theme }) => theme.desktop} {
    grid-template-columns: minmax(0, 1fr) 440px;
  }
`

export function NewSalePage({ section }) {
  const texts = SECTIONS[section]
  const { message } = App.useApp()
  const queryClient = useQueryClient()
  const [lines, setLines] = useState([])
  const [sale, setSale] = useState(null)

  const add = (product) => {
    if (product.usable_quantity === 0) {
      message.warning(`${product.name} is out of stock`)
      return
    }
    setLines((current) =>
      current.some((line) => line.product.id === product.id)
        ? current.map((line) =>
            line.product.id === product.id
              ? { product, quantity: (line.quantity ?? 0) + 1 }
              : line,
          )
        : [...current, { product, quantity: 1 }],
    )
  }

  const change = (id, quantity) =>
    setLines((current) =>
      current.map((line) => (line.product.id === id ? { ...line, quantity } : line)),
    )

  // Shows the current prices and stock in the cart.
  const refresh = async () => {
    const found = await Promise.all(
      lines.map(({ product }) =>
        queryClient.fetchQuery(sellableQuery(section, product.product_code)).catch(() => []),
      ),
    )
    const latest = new Map(found.flat().map((product) => [product.id, product]))
    setLines((current) =>
      current.map((line) => ({ ...line, product: latest.get(line.product.id) ?? line.product })),
    )
  }

  return (
    <>
      <PageHeader title={texts.newTitle} description={texts.newDescription} />
      <Columns>
        <ProductPicker section={section} onAdd={add} />
        <Panel title={texts.cartTitle}>
          <CartLines
            lines={lines}
            onChange={change}
            onRemove={(id) =>
              setLines((current) => current.filter((line) => line.product.id !== id))
            }
          />
          <Checkout
            section={section}
            lines={lines}
            onRefused={refresh}
            onSold={(recorded) => {
              setLines([])
              setSale(recorded)
            }}
          />
        </Panel>
      </Columns>
      {sale && (
        <SaleModal
          sale={sale}
          title={texts.completedTitle}
          closeText={texts.newTitle}
          onClose={() => setSale(null)}
        />
      )}
    </>
  )
}
