import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { summaryService } from '../api/summaryService'

const fmt = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val ?? 0)

const fmtDate = (str) => {
  if (!str) return '—'
  const [y, m, d] = str.split('T')[0].split('-')
  return `${d} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(m) - 1]} ${y}`
}

// ── Spinner ────────────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '64px' }}>
      <svg width="36" height="36" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="14" fill="none" stroke="var(--border)" strokeWidth="3" />
        <circle cx="18" cy="18" r="14" fill="none" stroke="var(--accent)" strokeWidth="3"
                strokeLinecap="round" strokeDasharray="22 66">
          <animateTransform attributeName="transform" type="rotate"
                            from="0 18 18" to="360 18 18" dur="0.75s" repeatCount="indefinite" />
        </circle>
      </svg>
    </div>
  )
}

// ── Error banner ───────────────────────────────────────────────────────────────
function ErrorBanner({ msg }) {
  if (!msg) return null
  return (
    <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 'var(--radius)', padding: '14px 18px', color: '#dc2626', fontSize: '0.875rem' }}>
      ⚠ {msg}
    </div>
  )
}

// ── Stat card ──────────────────────────────────────────────────────────────────
function StatCard({ label, value, accent }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', boxShadow: 'var(--shadow-sm)', borderTop: `3px solid ${accent}` }}>
      <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>{label}</p>
      <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>{value}</p>
    </div>
  )
}

// ── Custom bar chart tooltip ───────────────────────────────────────────────────
function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: '8px', padding: '8px 14px', boxShadow: 'var(--shadow)', fontSize: '0.82rem' }}>
      <span style={{ fontWeight: 600 }}>{payload[0].name}</span>
      <div style={{ color: 'var(--accent)' }}>{fmt(payload[0].value)}</div>
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    summaryService.getSummary()
      .then(setSummary)
      .catch(() => setError('Failed to load summary. Make sure the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />
  if (error)   return <ErrorBanner msg={error} />

  const netPositive = (summary.netPosition ?? 0) >= 0

  const chartData = Object.entries(summary.expensesByCategory ?? {})
    .map(([name, amount]) => ({ name, amount: Number(amount) }))
    .sort((a, b) => b.amount - a.amount)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* Page heading */}
      <div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Dashboard</h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Your financial snapshot for this month</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <StatCard label="Total Payable"    value={fmt(summary.totalPayable)}    accent="#f87171" />
        <StatCard label="Total Receivable" value={fmt(summary.totalReceivable)} accent="#34d399" />
        <StatCard label="Net Position"     value={fmt(summary.netPosition)}     accent={netPositive ? '#34d399' : '#f87171'} />
        <StatCard label="Monthly Expenses" value={fmt(summary.monthlyExpenses)} accent="var(--accent-light)" />
      </div>

      {/* Charts + table row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>

        {/* Bar chart */}
        <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '20px' }}>Expenses by Category</h2>
          {chartData.length === 0
            ? <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', padding: '24px 0', textAlign: 'center' }}>No expenses recorded this month.</p>
            : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={chartData} barSize={32} margin={{ top: 0, right: 8, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={v => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} width={52} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(124,58,237,0.06)' }} />
                  <Bar dataKey="amount" name="Amount" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )
          }
        </div>

        {/* Overdue records table */}
        <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '20px' }}>
            Overdue Records
            {summary.overdueRecords?.length > 0 && (
              <span style={{ marginLeft: '8px', background: '#fee2e2', color: '#dc2626', fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: '999px' }}>
                {summary.overdueRecords.length}
              </span>
            )}
          </h2>

          {!summary.overdueRecords?.length
            ? <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', padding: '24px 0', textAlign: 'center' }}>No overdue records. You&apos;re all caught up!</p>
            : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
                  <thead>
                    <tr>
                      {['Title', 'Party', 'Amount Left', 'Due Date'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '0 12px 10px 0', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {summary.overdueRecords.map((rec, i) => (
                      <tr key={rec.id} style={{ background: i % 2 === 1 ? '#fafafa' : 'transparent' }}>
                        <td style={{ padding: '10px 12px 10px 0', fontWeight: 600 }}>{rec.title}</td>
                        <td style={{ padding: '10px 12px 10px 0', color: 'var(--text-secondary)' }}>{rec.partyName ?? '—'}</td>
                        <td style={{ padding: '10px 12px 10px 0', color: '#dc2626', fontWeight: 600 }}>{fmt(rec.amountLeft)}</td>
                        <td style={{ padding: '10px 0', color: 'var(--text-secondary)' }}>{fmtDate(rec.dueDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }
        </div>

      </div>
    </div>
  )
}
