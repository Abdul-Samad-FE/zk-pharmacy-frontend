import { Checkbox } from 'antd'
import styled from 'styled-components'

const Group = styled.fieldset`
  margin: 0;
  padding: 8px 0;
  border: 0;
  border-top: 1px solid ${({ theme }) => theme.color.border};

  legend {
    float: left;
    width: 140px;
    font-weight: 500;
  }

  > div {
    display: grid;
    gap: 4px;
  }
`

const moduleLabel = (module) => {
  const text = module.replaceAll('_', ' ')
  return text[0].toUpperCase() + text.slice(1)
}

/** Checkboxes grouped by module. Permissions the current user lacks cannot be granted. */
export function PermissionPicker({ permissions, value, onChange, disabled, canGrant }) {
  const modules = [...new Set(permissions.map((permission) => permission.module))]
  const toggle = (code, checked) =>
    onChange(checked ? [...value, code] : value.filter((item) => item !== code))

  return modules.map((module) => (
    <Group key={module}>
      <legend>{moduleLabel(module)}</legend>
      <div>
        {permissions
          .filter((permission) => permission.module === module)
          .map(({ code, description }) => (
            <Checkbox
              key={code}
              checked={value.includes(code)}
              disabled={disabled || !canGrant(code)}
              onChange={(event) => toggle(code, event.target.checked)}
            >
              {description}
            </Checkbox>
          ))}
      </div>
    </Group>
  ))
}
