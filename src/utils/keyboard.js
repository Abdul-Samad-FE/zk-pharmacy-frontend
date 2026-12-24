/**
 * Enter confirms a typed date, and barcode scanners send it after each code. Neither
 * should save a form that may not be finished.
 */
export const keepEnterInField = (event) => {
  if (event.key === 'Enter') event.preventDefault()
}
