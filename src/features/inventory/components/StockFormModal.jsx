import { Modal } from 'antd'

import { Form } from '../../../components/common/Form'
import { useServerErrors } from '../../../hooks/useServerErrors'
import { emptyToNull } from '../../../utils/fields'

const FORM_ID = 'stock-form'

/** The frame shared by the stock and return dialogs. `save` receives the values and does the request. */
export function StockFormModal({
  title,
  okText,
  okDisabled,
  cancelText,
  danger,
  width,
  form,
  save,
  onSaved,
  onClose,
  children,
}) {
  const { formError, run } = useServerErrors(form)

  const onSubmit = async (values) => {
    let result
    const saved = await run(async () => {
      result = await save(emptyToNull(values))
    })
    if (saved) {
      onClose()
      onSaved(result)
    }
  }

  return (
    <Modal
      open
      width={width}
      title={title}
      okText={okText}
      cancelText={cancelText}
      okButtonProps={{ htmlType: 'submit', form: FORM_ID, danger, disabled: okDisabled }}
      confirmLoading={form.formState.isSubmitting}
      onCancel={onClose}
      mask={{ closable: false }}
    >
      <Form id={FORM_ID} onSubmit={form.handleSubmit(onSubmit)} error={formError}>
        {children}
      </Form>
    </Modal>
  )
}
