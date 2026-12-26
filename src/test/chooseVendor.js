import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

/** Picks a vendor in a stock form. The list opens outside the dialog. */
export async function chooseVendor(dialog, name = 'Lahore Medico') {
  await userEvent.click(dialog.getByLabelText('Vendor'))
  const option = { exact: false, selector: '.ant-select-item *' }
  await userEvent.click(await screen.findByText(name, option))
}
