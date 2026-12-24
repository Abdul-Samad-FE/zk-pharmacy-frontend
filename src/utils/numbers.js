const format = new Intl.NumberFormat('en')

export const formatCount = (value) => format.format(value)

/** A stock change with its sign, such as +40 or −3. */
export const formatChange = (value) =>
  value > 0 ? `+${format.format(value)}` : format.format(value).replace('-', '−')
