import { useState } from 'react'
import Modal from './Modal'
import { formatCurrency, formatPct, generateId, INVESTMENT_TYPES } from '../utils'

const EMPTY = { name: '', ticker: '', type: 'Stock', quantity: '', costBasis: '', currentPrice: '' }

export default function Investments({ investments, setInvestments }) {
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY)

  const openAdd = () => { setForm(EMPTY); setModal({ mode: 'add' }) }
  const openEdit = inv => { setForm({ ...inv }); setModal({ mode: 'edit', id: inv.id }) }
  const closeModal = () => setModal(null)

  const save = () => {
    if (!form.name.trim() || !form.quantity || !form.currentPrice) return
    const parsed = {
      ...form,
      ticker: form.ticker?.toUpperCase().trim(),
      quantity: parseFloat(form.quantity),
      costBasis: parseFloat(form.costBasis) || 0,
      currentPrice: parseFloat(form.currentPrice),
    }
    if (modal.mode === 'add') {
      setInvestments(prev => [...prev, { ...parsed, id: generateId() }])
    } else {
      setInvestments(prev => prev.map(i => i.id === modal.id ? { ...parsed, id: modal.id } : i))
    }
    closeModal()
  }

  const remove = id => {
    if (window.confirm('Delete this investment?')) {
      setInvestments(prev => prev.filter(i => i.id !== id))
    }
  }

  const rows = investments.map(inv => ({
    ...inv,
    tv: inv.quantity * inv.currentPrice,
    tc: inv.quantity * inv.costBasis,
    pnl: inv.quantity * (inv.currentPrice - inv.costBasis),
    pnlPct: inv.costBasis > 0 ? ((inv.currentPrice - inv.costBasis) / inv.costBasis) * 100 : 0,
  })).sort((a, b) => b.tv - a.tv)

  const totalValue = rows.reduce((s, i) => s + i.tv, 0)
  const totalCost = rows.reduce((s, i) => s + i.tc, 0)
  const totalPnl = totalValue - totalCost
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0

  // Live preview in form
  const previewQty = parseFloat(form.quantity) || 0
  const previewPrice = parseFloat(form.currentPrice) || 0
  const previewCost = parseFloat(form.costBasis) || 0
  const previewValue = previewQty * previewPrice
  const previewPnl = previewQty * (previewPrice - previewCost)
  const showPreview = previewQty > 0 && previewPrice > 0

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Investments</div>
          <div className="page-sub">Stocks, ETFs, crypto & more</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Investment</button>
      </div>

      {investments.length > 0 && (
        <div className="stat-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card" style={{ '--card-accent': '#4ade80' }}>
            <div className="stat-label">Portfolio Value</div>
            <div className="stat-value">{formatCurrency(totalValue)}</div>
            <div className="stat-sub">{investments.length} position{investments.length !== 1 ? 's' : ''}</div>
          </div>
          <div className="stat-card" style={{ '--card-accent': '#fbbf24' }}>
            <div className="stat-label">Cost Basis</div>
            <div className="stat-value">{formatCurrency(totalCost)}</div>
            <div className="stat-sub">Amount invested</div>
          </div>
          <div className="stat-card" style={{ '--card-accent': totalPnl >= 0 ? '#4ade80' : '#f87171' }}>
            <div className="stat-label">Total P&L</div>
            <div className={`stat-value ${totalPnl >= 0 ? 'gain' : 'loss'}`}>{formatCurrency(totalPnl)}</div>
            {totalCost > 0 && (
              <span className={`stat-badge badge-${totalPnl >= 0 ? 'green' : 'red'}`}>
                {formatPct(totalPnlPct)}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="table-wrap">
        <div className="table-header">
          <span className="table-title">All Positions</span>
          {investments.length > 0 && (
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>
              {investments.length} position{investments.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {investments.length === 0 ? (
          <div className="table-empty">
            <div style={{ fontSize: 36, marginBottom: 12 }}>📈</div>
            <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text)', marginBottom: 6 }}>No investments yet</div>
            <div>Add stocks, ETFs, crypto, or other assets to track your portfolio</div>
            <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={openAdd}>+ Add Investment</button>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Ticker</th>
                <th>Type</th>
                <th style={{ textAlign: 'right' }}>Qty</th>
                <th style={{ textAlign: 'right' }}>Cost/Unit</th>
                <th style={{ textAlign: 'right' }}>Price/Unit</th>
                <th style={{ textAlign: 'right' }}>Total Value</th>
                <th style={{ textAlign: 'right' }}>P&L</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(inv => (
                <tr key={inv.id}>
                  <td className="td-main">{inv.name}</td>
                  <td>
                    {inv.ticker
                      ? <span className="type-badge" style={{ fontFamily: 'monospace', letterSpacing: 0.5 }}>{inv.ticker}</span>
                      : <span style={{ color: 'var(--muted)' }}>—</span>}
                  </td>
                  <td><span className="type-badge">{inv.type}</span></td>
                  <td style={{ textAlign: 'right' }} className="td-mono">
                    {inv.quantity.toLocaleString(undefined, { maximumFractionDigits: 6 })}
                  </td>
                  <td style={{ textAlign: 'right' }} className="td-mono">{formatCurrency(inv.costBasis)}</td>
                  <td style={{ textAlign: 'right' }} className="td-mono">{formatCurrency(inv.currentPrice)}</td>
                  <td style={{ textAlign: 'right' }} className="td-main">{formatCurrency(inv.tv)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div className={inv.pnl >= 0 ? 'gain' : 'loss'} style={{ fontWeight: 600, fontSize: 13 }}>
                      {formatCurrency(inv.pnl)}
                    </div>
                    {inv.tc > 0 && (
                      <div style={{ fontSize: 11, color: inv.pnlPct >= 0 ? 'var(--green)' : 'var(--red)' }}>
                        {formatPct(inv.pnlPct)}
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="td-actions" style={{ justifyContent: 'flex-end' }}>
                      <button className="btn-icon" onClick={() => openEdit(inv)} title="Edit">✏️</button>
                      <button className="btn-icon btn-icon-danger" onClick={() => remove(inv.id)} title="Delete">🗑️</button>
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
          title={modal.mode === 'add' ? 'Add Investment' : 'Edit Investment'}
          onClose={closeModal}
        >
          <div className="form-grid">
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
              <div className="form-field">
                <label className="form-label">Name *</label>
                <input
                  className="form-input"
                  placeholder="e.g. Apple Inc."
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  autoFocus
                />
              </div>
              <div className="form-field">
                <label className="form-label">Ticker</label>
                <input
                  className="form-input"
                  placeholder="AAPL"
                  value={form.ticker || ''}
                  onChange={e => setForm(f => ({ ...f, ticker: e.target.value }))}
                  style={{ textTransform: 'uppercase' }}
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">Type</label>
              <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {INVESTMENT_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Quantity *</label>
              <input
                className="form-input"
                type="number"
                placeholder="0"
                value={form.quantity}
                onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-field">
                <label className="form-label">Avg Cost / Unit</label>
                <input
                  className="form-input"
                  type="number"
                  placeholder="0.00"
                  value={form.costBasis}
                  onChange={e => setForm(f => ({ ...f, costBasis: e.target.value }))}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Current Price / Unit *</label>
                <input
                  className="form-input"
                  type="number"
                  placeholder="0.00"
                  value={form.currentPrice}
                  onChange={e => setForm(f => ({ ...f, currentPrice: e.target.value }))}
                />
              </div>
            </div>

            {showPreview && (
              <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: '12px 14px', fontSize: 13, border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ color: 'var(--muted)' }}>Total Value</span>
                  <span style={{ fontWeight: 600 }}>{formatCurrency(previewValue)}</span>
                </div>
                {previewCost > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Unrealized P&L</span>
                    <span style={{ fontWeight: 600, color: previewPnl >= 0 ? 'var(--green)' : 'var(--red)' }}>
                      {previewPnl >= 0 ? '+' : ''}{formatCurrency(previewPnl)}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="form-actions">
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>
                {modal.mode === 'add' ? 'Add Investment' : 'Save Changes'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
