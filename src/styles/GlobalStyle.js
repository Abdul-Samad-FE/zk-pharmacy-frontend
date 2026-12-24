import { createGlobalStyle } from 'styled-components'

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  body {
    margin: 0;
    background: ${({ theme }) => theme.color.background};
    color: ${({ theme }) => theme.color.text};
    font-family: ${({ theme }) => theme.font};
    font-size: 14px;
    line-height: 1.5;
  }

  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.color.blue};
    outline-offset: 2px;
  }

  /* With a receipt open, only the receipt is printed. */
  @media print {
    body:has(.receipt) > *:not(:has(.receipt)),
    body:has(.receipt) .no-print,
    .ant-modal-mask, .ant-modal-header, .ant-modal-footer, .ant-modal-close {
      display: none !important;
    }

    body:has(.receipt) {
      background: none;
      overflow: visible !important;

      .ant-modal-root, .ant-modal-wrap, .ant-modal, .ant-modal-container, .ant-modal-content {
        position: static !important;
        width: auto !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow: visible !important;
        box-shadow: none !important;
        transform: none !important;
      }
    }

    .receipt { margin: 0 !important; }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
`
