import { tokens } from './tokens'

const { color } = tokens

export const antdTheme = {
  token: {
    colorPrimary: color.teal,
    colorInfo: color.blue,
    colorLink: color.blue,
    colorSuccess: color.success,
    colorSuccessBg: '#E3F4E8',
    colorWarning: color.warning,
    colorError: color.danger,
    colorText: color.text,
    colorTextSecondary: color.textSecondary,
    colorTextDescription: color.textSecondary,
    colorBgLayout: color.background,
    colorBgContainer: color.surface,
    colorBorder: color.border,
    colorBorderSecondary: color.border,
    borderRadius: 6,
    borderRadiusLG: 8,
    borderRadiusSM: 4,
    fontFamily: tokens.font,
    fontSize: 14,
  },
  components: {
    Menu: {
      darkItemBg: color.navy,
      darkItemColor: '#DCE6EE',
      darkItemSelectedBg: color.teal,
      darkItemHoverBg: 'rgba(255, 255, 255, 0.08)',
      darkGroupTitleColor: color.onNavyMuted,
      itemHeight: 34,
      itemMarginBlock: 2,
      itemBorderRadius: 5,
      groupTitleFontSize: 12,
    },
    Table: { headerBg: '#EDF3F6', headerColor: color.text, cellPaddingBlockSM: 9 },
    // Bordered inputs need more contrast than dividers do.
    Input: { colorBorder: '#A9B8C3' },
    DatePicker: { colorBorder: '#A9B8C3' },
    InputNumber: { colorBorder: '#A9B8C3' },
    Select: { colorBorder: '#A9B8C3' },
  },
}
