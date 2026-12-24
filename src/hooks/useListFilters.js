import { useSearchParams } from 'react-router'

/** List filters kept in the URL, so a filtered view survives a reload and can be shared. */
export function useListFilters(...names) {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = Object.fromEntries(names.map((name) => [name, searchParams.get(name) ?? '']))
  const page = Math.max(1, Number.parseInt(searchParams.get('page'), 10) || 1)

  const write = (values) =>
    setSearchParams(Object.fromEntries(Object.entries(values).filter(([, value]) => value)))

  return {
    filters,
    page,
    isFiltered: Object.values(filters).some(Boolean),
    // A changed filter starts again from the first page.
    setFilter: (name, value) => write({ ...filters, [name]: value }),
    setFilters: (values) => write({ ...filters, ...values }),
    setPage: (value) => write({ ...filters, page: String(value) }),
  }
}
