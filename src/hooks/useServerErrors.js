import { useState } from 'react'

/**
 * Runs a request for a form. Errors about a known field go next to that field;
 * anything else is returned as `formError`. `aliases` maps names of the API to fields.
 */
export function useServerErrors({ setError, getValues }, aliases = {}) {
  const [formError, setFormError] = useState(null)

  const run = async (request) => {
    setFormError(null)
    try {
      await request()
      return true
    } catch (error) {
      const known = Object.keys(getValues())
      const nameOf = (field) => {
        const [, first, ...rest] = field.split('.')
        // A form can show the parts of a nested value, such as stock.quantity, by themselves.
        const name = known.includes(first) ? first : (rest.at(-1) ?? first)
        return aliases[name] ?? name
      }
      const matched = error.details
        ?.map((detail) => ({ ...detail, name: nameOf(detail.field) }))
        .filter(({ name }) => known.includes(name))
      matched?.forEach(({ name, message }) => setError(name, { message }))
      if (!matched?.length) setFormError(error.message)
      return false
    }
  }

  return { formError, run }
}
