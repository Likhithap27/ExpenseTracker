import { NavLink, Outlet } from 'react-router-dom'
import ChatWidget from './ChatWidget'

const NAV_ITEMS = [
  {
    to: '/',
    end: true,
    label: 'Dashboard',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    to: '/expenses',
    label: 'Expenses',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
        <line x1="6" y1="15" x2="9" y2="15" />
        <line x1="12" y1="15" x2="15" y2="15" />
      </svg>
    ),
  },
  {
    to: '/finance',
    label: 'Finance',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
        <polyline points="16 7 22 7 22 13" />
      </svg>
    ),
  },
  {
    to: '/calculator',
    label: 'Calculator',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <rect x="8" y="6" width="8" height="3" rx="0.5" />
        <circle cx="8" cy="13" r="0.8" fill="currentColor" />
        <circle cx="12" cy="13" r="0.8" fill="currentColor" />
        <circle cx="16" cy="13" r="0.8" fill="currentColor" />
        <circle cx="8" cy="17" r="0.8" fill="currentColor" />
        <circle cx="12" cy="17" r="0.8" fill="currentColor" />
        <circle cx="16" cy="17" r="0.8" fill="currentColor" />
      </svg>
    ),
  },
]

const styles = {
  shell: {
    display: 'flex',
    height: '100vh',
    overflow: 'hidden',
  },
  sidebar: {
    width: 'var(--sidebar-width)',
    minWidth: 'var(--sidebar-width)',
    background: 'var(--sidebar-bg)',
    display: 'flex',
    flexDirection: 'column',
    borderRight: '1px solid var(--sidebar-border)',
    overflow: 'hidden',
  },
  brand: {
    padding: '28px 24px 20px',
    borderBottom: '1px solid var(--sidebar-border)',
  },
  brandName: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#ffffff',
    letterSpacing: '-0.01em',
  },
  brandSub: {
    fontSize: '0.72rem',
    color: 'var(--sidebar-text)',
    marginTop: '2px',
  },
  nav: {
    flex: 1,
    padding: '16px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    overflowY: 'auto',
  },
  navLabel: {
    fontSize: '0.65rem',
    fontWeight: 600,
    color: 'var(--sidebar-text)',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    padding: '0 12px',
    marginBottom: '6px',
  },
  link: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 12px',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: 500,
    color: 'var(--sidebar-text)',
    transition: 'background 0.15s, color 0.15s',
    cursor: 'pointer',
  },
  footer: {
    padding: '16px 24px',
    borderTop: '1px solid var(--sidebar-border)',
    fontSize: '0.72rem',
    color: 'var(--sidebar-text)',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  topbar: {
    background: 'var(--white)',
    borderBottom: '1px solid var(--border)',
    padding: '0 32px',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexShrink: 0,
  },
  topbarDate: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  content: {
    flex: 1,
    overflowY: 'auto',
    padding: '32px',
  },
}

function linkStyle({ isActive }) {
  return {
    ...styles.link,
    ...(isActive
      ? { background: 'var(--sidebar-active-bg)', color: 'var(--sidebar-active-color)' }
      : {}),
  }
}

function TopbarTitle() {
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
  return <span style={styles.topbarDate}>{today}</span>
}

export default function Layout() {
  return (
    <div style={styles.shell}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <div style={styles.brandName}>Finance Tracker</div>
          <div style={styles.brandSub}>Personal money manager</div>
        </div>

        <nav style={styles.nav}>
          <div style={styles.navLabel}>Menu</div>
          {NAV_ITEMS.map(({ to, end, label, icon }) => (
            <NavLink key={to} to={to} end={end} style={linkStyle}>
              {icon}
              {label}
            </NavLink>
          ))}
        </nav>

        <div style={styles.footer}>v1.0.0</div>
      </aside>

      <div style={styles.main}>
        <header style={styles.topbar}>
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Finance Tracker
          </span>
          <TopbarTitle />
        </header>

        <main style={styles.content}>
          <Outlet />
        </main>
      </div>

      <ChatWidget />
    </div>
  )
}
