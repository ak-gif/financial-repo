import { useState, useEffect } from 'react'
import Overview from './components/Overview'
import Accounts from './components/Accounts'
import Investments from './components/Investments'
import './App.css'

function useStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored ? JSON.parse(stored) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue]
}

const TABS = [
  { id: 'overview', label: 'Overview', icon: '◈' },
  { id: 'accounts', label: 'Accounts', icon: '🏦' },
  { id: 'investments', label: 'Investments', icon: '📈' },
]

export default function App() {
  const [tab, setTab] = useState('overview')
  const [accounts, setAccounts] = useStorage('fd_accounts', [])
  const [investments, setInvestments] = useStorage('fd_investments', [])
  const [snapshots, setSnapshots] = useStorage('fd_snapshots', [])

  const totalCash = accounts.reduce((s, a) => s + Number(a.balance), 0)
  const totalInvestments = investments.reduce((s, i) => s + i.quantity * i.currentPrice, 0)
  const netWorth = totalCash + totalInvestments

  const fmtCompact = n =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      notation: 'compact',
    }).format(n)

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">$</div>
          <div>
            <div className="logo-text">CapitalTrack</div>
            <div className="logo-sub">Financial Dashboard</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Navigation</div>
          {TABS.map(t => (
            <button
              key={t.id}
              className={`nav-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-summary">
          <div className="sidebar-summary-label">Net Worth</div>
          <div className="sidebar-summary-amount">{fmtCompact(netWorth)}</div>
          <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
            <div>
              <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 2 }}>Cash</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)' }}>{fmtCompact(totalCash)}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 2 }}>Invested</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--green)' }}>{fmtCompact(totalInvestments)}</div>
            </div>
          </div>
        </div>
      </aside>

      <main className="main">
        {tab === 'overview' && (
          <Overview
            accounts={accounts}
            investments={investments}
            snapshots={snapshots}
            setSnapshots={setSnapshots}
            netWorth={netWorth}
            totalCash={totalCash}
            totalInvestments={totalInvestments}
          />
        )}
        {tab === 'accounts' && (
          <Accounts accounts={accounts} setAccounts={setAccounts} />
        )}
        {tab === 'investments' && (
          <Investments investments={investments} setInvestments={setInvestments} />
        )}
      </main>
    </div>
  )
}
