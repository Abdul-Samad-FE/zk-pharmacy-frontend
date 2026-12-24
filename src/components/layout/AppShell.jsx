import { Drawer } from 'antd'
import { useState } from 'react'
import { Outlet, ScrollRestoration, useMatches } from 'react-router'
import styled from 'styled-components'

import { useAuth } from '../../features/auth/AuthContext'
import { tokens } from '../../styles/tokens'
import { Forbidden } from '../feedback/Forbidden'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

const Aside = styled.aside`
  display: none;

  ${({ theme }) => theme.desktop} {
    display: block;
    position: fixed;
    inset: 0 auto 0 0;
    width: ${({ theme }) => theme.sidebarWidth}px;
  }
`

const Content = styled.div`
  ${({ theme }) => theme.desktop} {
    margin-left: ${({ theme }) => theme.sidebarWidth}px;
  }
`

const Main = styled.main`
  max-width: 1440px;
  padding: 16px 12px 32px;

  &:focus {
    outline: none;
  }

  ${({ theme }) => theme.desktop} {
    padding: 20px 20px 40px;
  }
`

const SkipLink = styled.a`
  position: fixed;
  top: 8px;
  left: 8px;
  z-index: 2000;
  padding: 8px 12px;
  background: ${({ theme }) => theme.color.surface};
  transform: translateY(-200%);

  &:focus {
    transform: none;
  }
`

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { can } = useAuth()
  const permission = useMatches().at(-1)?.handle?.permission
  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <SkipLink href="#main">Skip to main content</SkipLink>
      <Aside>
        <Sidebar />
      </Aside>
      <Drawer
        placement="left"
        size={tokens.sidebarWidth + 24}
        open={menuOpen}
        onClose={closeMenu}
        closable={false}
        aria-label="Navigation"
        styles={{ body: { padding: 0 } }}
      >
        <Sidebar onNavigate={closeMenu} />
      </Drawer>
      <Content>
        <TopBar onOpenMenu={() => setMenuOpen(true)} />
        <Main id="main" tabIndex={-1}>
          {can(permission) ? <Outlet /> : <Forbidden />}
        </Main>
      </Content>
      <ScrollRestoration />
    </>
  )
}
