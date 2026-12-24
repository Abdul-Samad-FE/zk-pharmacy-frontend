import { useState } from 'react'

/**
 * Runs a request for a form. Errors about a known field go next to that field;
 * anything else is returned as `formError`.
 */
export function useServerErrors({ setError, getValues }) {
  const [formError, setFormError] = useState(null)

  const run = async (request) => {
    setFormError(null)
    try {
      await request()
      return true
    } catch (error) {
      const known = Object.keys(getValues())
      const matched = error.details
        ?.map((detail) => ({ ...detail, name: detail.field.split('.')[1] }))
        .filter(({ name }) => known.includes(name))
      matched?.forEach(({ name, message }) => setError(name, { message }))
      if (!matched?.length) setFormError(error.message)
      return false
    }
  }

  return { formError, run }
}
