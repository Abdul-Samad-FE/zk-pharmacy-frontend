import { useActiveDepartments } from '../hooks/useDepartments'

/** Department name for a code from the URL; shows the code until the name is known. */
export function DepartmentName({ code }) {
  const { data } = useActiveDepartments()
  return data?.items.find((department) => department.code === code)?.name ?? code
}
