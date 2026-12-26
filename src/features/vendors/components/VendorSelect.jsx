import { Button, Select } from 'antd'
import { useState } from 'react'
import styled from 'styled-components'

import { useVendors } from '../hooks/useVendors'
import { VendorFormModal } from './VendorFormModal'

const Row = styled.div`
  display: flex;
  gap: 8px;

  .ant-select {
    flex: 1;
    min-width: 0;
  }
`

const toOption = ({ id, name, address }) => ({ value: id, label: name, address })

/** Chooses an active vendor by name, or adds one. The value is the id of the vendor. */
export function VendorSelect({ value, onChange, ...props }) {
  const [search, setSearch] = useState('')
  // Kept, because a later search can leave the chosen vendor out of the list.
  const [chosen, setChosen] = useState(null)
  const [isAdding, setIsAdding] = useState(false)
  const vendors = useVendors({ search, is_active: true, page: 1, page_size: 50 })

  const options = (vendors.data?.items ?? []).map(toOption)
  if (chosen && chosen.value === value && !search && !options.some((o) => o.value === value)) {
    options.unshift(chosen)
  }

  const choose = (option) => {
    setChosen(option)
    setSearch('')
    onChange(option.value)
  }

  return (
    <Row>
      <Select
        {...props}
        value={value}
        placeholder="Search by name"
        showSearch={{ filterOption: false, searchValue: search, onSearch: setSearch }}
        loading={vendors.isFetching}
        options={options}
        optionRender={({ data }) => (data.address ? `${data.label}, ${data.address}` : data.label)}
        notFoundContent={vendors.isError ? vendors.error.message : 'No vendor found'}
        onChange={(_, option) => choose(option)}
      />
      <Button onClick={() => setIsAdding(true)}>New vendor</Button>
      {isAdding && (
        <VendorFormModal
          onSaved={(vendor) => choose(toOption(vendor))}
          onClose={() => setIsAdding(false)}
        />
      )}
    </Row>
  )
}
