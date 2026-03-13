import { useState } from 'react'
import Modal from './Modal'
import { formatCurrency, generateId, ACCOUNT_TYPES } from '../utils'

const EMPTY = { name: '', type: 'Checking', balance: '', currency: 'USD', institution: '' }
const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'BRL', 'INR']

export default function Accounts({ accounts, setAccounts }) {
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY)

  const openAdd = () => { setForm(EMPTY); setModal({ mode: 'add' }) }
  const openEdit = acc => { setForm({ ...acc }); setModal({ mode: 'edit', id: acc.id }) }
  const closeModal = () => setModal(null)

  const save = () => {
    if (!form.name.trim() || form.balance === '') return
    const balance = parseFloat(form.balance)
    if (isNaN(balance)) return
    if (modal.mode === 'add') {
      setAccounts(prev => [...prev, { ...form, balance, id: generateId() }])
    } else {
      setAccounts(prev => prev.map(a => a.id === modal.id ? { ...form, balance } : a))
    }
    closeModal()
  }

  const remove = id => {
    if (window.confirm('Delete this account?')) {
      setAccounts(prev => prev.filter(a => a.id !== id))
    }
  }

  const total = accounts.reduce((s, a) => s + a.balance, 0)
  const sorted = [...accounts].sort((a, b) => b.balance - a.balance)

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Accounts</div>
          <div className="page-sub">Cash, bank & savings accounts</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Account</button>
      </div>

      {accounts.length > 0 && (
        <div className="stat-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card" style={{ '--card-accent': '#60a5fa' }}>
            <div className="stat-label">Total Cash</div>
            <div className="stat-value">{formatCurrency(total)}</div>
            <div className="stat-sub">{accounts.length} account{accounts.length !== 1 ? 's' : ''}</div>
          </div>
        </div>
      )}

      <div className="table-wrap">
        <div className="table-header">
          <span className="table-title">All Accounts</span>
          {accounts.length > 0 && (
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>
              {accounts.length} account{accounts.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {accounts.length === 0 ? (
          <div className="table-empty">
            <div style={{ fontSize: 36, marginBottom: 12 }}>🏦</div>
            <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text)', marginBottom: 6 }}>No accounts yet</div>
            <div>Add your checking, savings, and cash accounts to start tracking</div>
            <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={openAdd}>+ Add Account</button>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Account</th>
                <th>Type</th>
                <th>Institution</th>
                <th>Currency</th>
                <th style={{ textAlign: 'right' }}>Balance</th>
                <th style={{ textAlign: 'right' }}>% of Cash</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(acc => (
                <tr key={acc.id}>
                  <td className="td-main">{acc.name}</td>
                  <td><span className="type-badge">{acc.type}</span></td>
                  <td>{acc.institution || <span style={{ color: 'var(--muted)' }}>—</span>}</td>
                  <td style={{ color: 'var(--text2)' }}>{acc.currency || 'USD'}</td>
                  <td style={{ textAlign: 'right' }} className="td-main">
                    {formatCurrency(acc.balance, acc.currency)}
                  </td>
                  <td style={{ textAlign: 'right', color: 'var(--text2)' }}>
                    {total > 0 ? ((acc.balance / total) * 100).toFixed(1) + '%' : '—'}
                  </td>
                  <td>
                    <div className="td-actions" style={{ justifyContent: 'flex-end' }}>
                      <button className="btn-icon" onClick={() => openEdit(acc)} title="Edit">✏️</button>
                      <button className="btn-icon btn-icon-danger" onClick={() => remove(acc.id)} title="Delete">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <Modal
          title={modal.mode === 'add' ? 'Add Account' : 'Edit Account'}
          onClose={closeModal}
        >
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Account Name *</label>
              <input
                className="form-input"
                placeholder="e.g. Chase Checking"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                autoFocus
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-field">
                <label className="form-label">Type</label>
                <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                  {ACCOUNT_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">Currency</label>
                <select className="form-select" value={form.currency || 'USD'} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}>
                  {CURRENCIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">Institution (optional)</label>
              <input
                className="form-input"
                placeholder="e.g. Chase Bank"
                value={form.institution || ''}
                onChange={e => setForm(f => ({ ...f, institution: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label className="form-label">Balance *</label>
              <input
                className="form-input"
                type="number"
                placeholder="0.00"
                value={form.balance}
                onChange={e => setForm(f => ({ ...f, balance: e.target.value }))}
              />
            </div>

            <div className="form-actions">
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>
                {modal.mode === 'add' ? 'Add Account' : 'Save Changes'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
