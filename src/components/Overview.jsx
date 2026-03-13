import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import { formatCurrency, COLORS } from '../utils'

export default function Overview({
  accounts, investments, snapshots, setSnapshots,
  netWorth, totalCash, totalInvestments,
}) {
  const totalCost = investments.reduce((s, i) => s + i.quantity * i.costBasis, 0)
  const totalValue = investments.reduce((s, i) => s + i.quantity * i.currentPrice, 0)
  const pnl = totalValue - totalCost
  const pnlPct = totalCost > 0 ? (pnl / totalCost) * 100 : 0

  // Pie chart: group by type
  const typeMap = {}
  if (totalCash > 0) typeMap['Cash'] = totalCash
  investments.forEach(inv => {
    const k = inv.type
    typeMap[k] = (typeMap[k] || 0) + inv.quantity * inv.currentPrice
  })
  const pieData = Object.entries(typeMap).map(([name, value]) => ({ name, value }))

  const takeSnapshot = () => {
    const today = new Date().toISOString().split('T')[0]
    const snap = { date: today, netWorth, cash: totalCash, investments: totalInvestments }
    setSnapshots(prev => {
      const idx = prev.findIndex(s => s.date === today)
      const next = idx >= 0 ? prev.map((s, i) => i === idx ? snap : s) : [...prev, snap]
      return next.sort((a, b) => a.date.localeCompare(b.date))
    })
  }

  const chartData = snapshots.map(s => ({
    date: s.date.slice(5),
    netWorth: s.netWorth,
    cash: s.cash,
    investments: s.investments,
  }))

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Overview</div>
          <div className="page-sub">{today}</div>
        </div>
        <button className="btn btn-primary" onClick={takeSnapshot}>
          📸 Save Snapshot
        </button>
      </div>

      {/* Stat cards */}
      <div className="stat-grid">
        <StatCard label="Net Worth" value={formatCurrency(netWorth)} accent="#7c6fff" sub="Total capital" />
        <StatCard
          label="Cash & Savings"
          value={formatCurrency(totalCash)}
          accent="#60a5fa"
          sub={`${accounts.length} account${accounts.length !== 1 ? 's' : ''}`}
        />
        <StatCard
          label="Investments"
          value={formatCurrency(totalInvestments)}
          accent="#4ade80"
          sub={`${investments.length} position${investments.length !== 1 ? 's' : ''}`}
        />
        <StatCard
          label="Total P&L"
          value={formatCurrency(pnl)}
          accent={pnl >= 0 ? '#4ade80' : '#f87171'}
          sub="On investments"
          badge={totalCost > 0 ? { value: formatPct(pnlPct), type: pnl >= 0 ? 'green' : 'red' } : null}
        />
      </div>

      {/* Charts row */}
      <div className="charts-grid">
        {/* Allocation pie */}
        <div className="chart-card">
          <div className="chart-title">Allocation</div>
          {pieData.length === 0 ? (
            <div className="chart-empty">
              <div>📊</div>
              <div>Add accounts or investments to see allocation</div>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%" cy="50%"
                    innerRadius={52} outerRadius={82}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={v => formatCurrency(v)}
                    contentStyle={{ background: '#1e2130', border: '1px solid #2a2d45', borderRadius: 8, color: '#e2e5f0', fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pie-legend">
                {pieData.map((item, i) => (
                  <div key={item.name} className="pie-legend-item">
                    <div className="pie-legend-left">
                      <div className="pie-dot" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="pie-legend-name">{item.name}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span className="pie-legend-pct">
                        {netWorth > 0 ? ((item.value / netWorth) * 100).toFixed(1) + '%' : '—'}
                      </span>
                      <span className="pie-legend-value">{formatCurrency(item.value)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Net worth history */}
        <div className="chart-card">
          <div className="chart-title">Net Worth History</div>
          {chartData.length < 2 ? (
            <div className="chart-empty">
              <div>📈</div>
              <div>Save snapshots over time to build your chart</div>
              <div style={{ fontSize: 12 }}>At least 2 snapshots needed</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="nwGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c6fff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7c6fff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2d45" />
                <XAxis dataKey="date" tick={{ fill: '#6b7090', fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={{ fill: '#6b7090', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={64}
                  tickFormatter={v => '$' + (v >= 1000000 ? (v / 1000000).toFixed(1) + 'M' : v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v)}
                />
                <Tooltip
                  formatter={v => formatCurrency(v)}
                  contentStyle={{ background: '#1e2130', border: '1px solid #2a2d45', borderRadius: 8, color: '#e2e5f0', fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="netWorth"
                  name="Net Worth"
                  stroke="#7c6fff"
                  strokeWidth={2}
                  fill="url(#nwGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Breakdown rows */}
      {(accounts.length > 0 || investments.length > 0) && (
        <div className="charts-grid">
          {accounts.length > 0 && (
            <div className="chart-card">
              <div className="chart-title">Accounts Breakdown</div>
              {[...accounts]
                .sort((a, b) => b.balance - a.balance)
                .slice(0, 6)
                .map((acc, i) => (
                  <BreakdownRow
                    key={acc.id}
                    name={acc.name}
                    sub={acc.type}
                    value={formatCurrency(acc.balance, acc.currency)}
                    pct={totalCash > 0 ? (acc.balance / totalCash) * 100 : 0}
                    color={COLORS[i % COLORS.length]}
                  />
                ))}
            </div>
          )}

          {investments.length > 0 && (
            <div className="chart-card">
              <div className="chart-title">Investments Breakdown</div>
              {investments
                .map(i => ({ ...i, tv: i.quantity * i.currentPrice, gain: i.quantity * (i.currentPrice - i.costBasis) }))
                .sort((a, b) => b.tv - a.tv)
                .slice(0, 6)
                .map((inv, i) => (
                  <BreakdownRow
                    key={inv.id}
                    name={inv.name}
                    sub={inv.ticker ? inv.ticker.toUpperCase() : inv.type}
                    value={formatCurrency(inv.tv)}
                    pct={totalInvestments > 0 ? (inv.tv / totalInvestments) * 100 : 0}
                    color={COLORS[i % COLORS.length]}
                    gain={inv.gain}
                  />
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, accent, sub, badge }) {
  return (
    <div className="stat-card" style={{ '--card-accent': accent }}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
      {badge && <span className={`stat-badge badge-${badge.type}`}>{badge.value}</span>}
    </div>
  )
}

function BreakdownRow({ name, sub, value, pct, color, gain }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 5 }}>
        <div>
          <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{name}</span>
          <span style={{ fontSize: 11, color: 'var(--muted)', marginLeft: 6 }}>{sub}</span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{value}</span>
          {gain !== undefined && (
            <span style={{ fontSize: 11, marginLeft: 6, color: gain >= 0 ? 'var(--green)' : 'var(--red)' }}>
              {gain >= 0 ? '+' : '-'}${Math.abs(gain).toFixed(0)}
            </span>
          )}
        </div>
      </div>
      <div style={{ height: 4, background: 'var(--surface3)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ height: '100%', background: color, width: `${pct}%`, borderRadius: 4, transition: 'width 0.5s ease' }} />
      </div>
    </div>
  )
}

function formatPct(n) {
  return `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`
}
