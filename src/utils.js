export const COLORS = [
  '#7c6fff', '#4ade80', '#f87171', '#fbbf24',
  '#60a5fa', '#f472b6', '#34d399', '#a78bfa',
  '#fb923c', '#2dd4bf',
]

export const ACCOUNT_TYPES = ['Checking', 'Savings', 'Money Market', 'Cash', 'CD', 'Other']
export const INVESTMENT_TYPES = ['Stock', 'ETF', 'Crypto', 'Bond', 'REIT', 'Mutual Fund', 'Other']

export const formatCurrency = (n, currency = 'USD') =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n || 0)

export const formatPct = n => `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`

export const generateId = () =>
  Math.random().toString(36).slice(2) + Date.now().toString(36)
