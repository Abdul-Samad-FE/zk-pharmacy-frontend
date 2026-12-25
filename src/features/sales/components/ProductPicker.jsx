import { useQueryClient } from '@tanstack/react-query'
import { Button, Input, Table } from 'antd'
import { useState } from 'react'
import styled from 'styled-components'

import { Panel } from '../../../components/common/Panel'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { formatAmount } from '../../../utils/money'
import { formatCount } from '../../../utils/numbers'
import { sellableQuery, useSellable } from '../hooks/useSales'
import { SECTIONS } from '../sections'

const Search = styled.div`
  padding: 12px;
`

// On phones the list scrolls by itself, so the cart below stays within reach.
const Results = styled.div`
  max-height: 45vh;
  overflow-y: auto;

  ${({ theme }) => theme.desktop} {
    max-height: none;
  }
`

const isExact = (product, text) =>
  product.barcode === text || product.product_code.toLowerCase() === text.toLowerCase()

/** Finds products to sell. A scanned barcode or a full product code adds the product at once. */
export function ProductPicker({ section, onAdd }) {
  const queryClient = useQueryClient()
  const [text, setText] = useState('')
  const [search, setSearch] = useState('')
  const products = useSellable(section, search)

  const handleSearch = async (value) => {
    const wanted = value.trim()
    if (wanted) {
      // If this fails, the table below shows the reason.
      const [first] = await queryClient.fetchQuery(sellableQuery(section, wanted)).catch(() => [])
      if (first && isExact(first, wanted)) {
        onAdd(first)
        // Unless the next code is already being typed.
        setText((current) => (current.trim() === wanted ? '' : current))
        setSearch('')
        return
      }
    }
    setSearch(wanted)
  }

  const columns = [
    {
      title: 'Product',
      dataIndex: 'name',
      render: (name, product) => (
        <>
          {name}
          <br />
          <small>{product.product_code}</small>
        </>
      ),
    },
    { title: 'Price', dataIndex: 'selling_price', align: 'right', render: formatAmount },
    { title: 'In stock', dataIndex: 'usable_quantity', align: 'right', render: formatCount },
    {
      title: '',
      key: 'add',
      align: 'right',
      render: (_, product) => (
        <Button
          size="small"
          disabled={product.usable_quantity === 0}
          aria-label={`Add ${product.name}`}
          onClick={() => onAdd(product)}
        >
          {product.usable_quantity === 0 ? 'None left' : 'Add'}
        </Button>
      ),
    },
  ]

  return (
    <Panel title={SECTIONS[section].productsTitle} flush>
      <Search>
        <Input.Search
          autoFocus
          allowClear
          aria-label="Find a product"
          placeholder="Scan a barcode, or type a name or code and press Enter"
          maxLength={100}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onSearch={handleSearch}
        />
      </Search>
      {products.isError ? (
        <ErrorState error={products.error} onRetry={products.refetch} />
      ) : (
        <Results>
          <Table
            size="small"
            rowKey="id"
            columns={columns}
            dataSource={products.data ?? []}
            loading={products.isPending || products.isPlaceholderData}
            scroll={{ x: 'max-content' }}
            pagination={false}
            locale={{
              emptyText: products.isPending ? ' ' : <EmptyState title="No products match" />,
            }}
          />
        </Results>
      )}
    </Panel>
  )
}
