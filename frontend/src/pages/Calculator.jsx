import { useState } from 'react'
import { calculatorService } from '../api/calculatorService'

const fmt = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val ?? 0)

// ── Shared styles ──────────────────────────────────────────────────────────────
const input    = { width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.95rem', color: 'var(--text-primary)', background: 'var(--white)', outline: 'none' }
const inputErr = { ...input, borderColor: '#f87171' }
const btnPrimary = { padding: '11px 32px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontSize: '0.95rem', fontWeight: 700, cursor: 'pointer' }

// ── Tiny helpers ───────────────────────────────────────────────────────────────
function FieldErr({ msg }) {
  if (!msg) return null
  return <span style={{ color: '#dc2626', fontSize: '0.72rem', marginTop: '4px', display: 'block' }}>{msg}</span>
}

function Field({ label, hint, children }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
        <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>
        {hint && <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{hint}</span>}
      </div>
      {children}
    </div>
  )
}

// ── Validation ─────────────────────────────────────────────────────────────────
function validate(d) {
  const e = {}
  if (!d.principal) e.principal = 'Required'
  else if (Number(d.principal) <= 0) e.principal = 'Must be greater than 0'
  if (!d.annualRate) e.annualRate = 'Required'
  else if (Number(d.annualRate) < 0) e.annualRate = 'Cannot be negative'
  if (!d.tenureMonths) e.tenureMonths = 'Required'
  else if (Number(d.tenureMonths) < 1) e.tenureMonths = 'Minimum 1 month'
  return e
}

// ── Stat card ──────────────────────────────────────────────────────────────────
function ResultCard({ label, value, accent, sub }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '20px 22px', boxShadow: 'var(--shadow-sm)', borderTop: `3px solid ${accent}` }}>
      <p style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>{label}</p>
      <p style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--text-primary)' }}>{value}</p>
      {sub && <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{sub}</p>}
    </div>
  )
}

// ── Stacked bar (inline SVG) ───────────────────────────────────────────────────
function StackedBar({ principal, interest, totalPayable }) {
  if (!totalPayable || totalPayable === 0) return null
  const principalPct = (principal / totalPayable) * 100
  const interestPct  = (interest  / totalPayable) * 100
  const W = 400, H = 44
  const pW = (principal / totalPayable) * W
  const iW = W - pW

  return (
    <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
      <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '18px' }}>Principal vs Interest Breakdown</h3>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', borderRadius: '10px', overflow: 'hidden' }} aria-label="Principal vs interest stacked bar">
        <rect x={0} y={0} width={pW} height={H} fill="var(--accent)" />
        <rect x={pW} y={0} width={iW} height={H} fill="#f59e0b" />
        {pW > 2 && iW > 2 && <line x1={pW} y1={0} x2={pW} y2={H} stroke="white" strokeWidth="2" />}
        {pW > 64 && <text x={pW / 2} y={H / 2 + 5} textAnchor="middle" fill="white" fontSize="13" fontWeight="700">{principalPct.toFixed(1)}%</text>}
        {iW > 64 && <text x={pW + iW / 2} y={H / 2 + 5} textAnchor="middle" fill="white" fontSize="13" fontWeight="700">{interestPct.toFixed(1)}%</text>}
      </svg>
      <div style={{ display: 'flex', gap: '28px', marginTop: '14px', flexWrap: 'wrap' }}>
        {[['var(--accent)', 'Principal', principal, principalPct], ['#f59e0b', 'Interest', interest, interestPct]].map(([bg, lbl, val, pct]) => (
          <div key={lbl} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
            <div style={{ width: 13, height: 13, borderRadius: '3px', background: bg, flexShrink: 0 }} />
            <span><strong>{lbl}</strong>&nbsp;—&nbsp;{fmt(val)}<span style={{ color: 'var(--text-secondary)', marginLeft: '4px' }}>({pct.toFixed(1)}%)</span></span>
          </div>
        ))}
      </div>
      <p style={{ marginTop: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)', background: '#f9fafb', borderRadius: '8px', padding: '12px 14px', lineHeight: 1.6 }}>
        On a principal of <strong style={{ color: 'var(--text-primary)' }}>{fmt(principal)}</strong>, you pay an additional{' '}
        <strong style={{ color: '#d97706' }}>{fmt(interest)}</strong> in interest — totalling{' '}
        <strong style={{ color: 'var(--accent)' }}>{fmt(totalPayable)}</strong>.
      </p>
    </div>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────────
function monthsBetween(fromDate) {
  if (!fromDate) return ''
  const from = new Date(fromDate)
  const now  = new Date()
  const months = (now.getFullYear() - from.getFullYear()) * 12 + (now.getMonth() - from.getMonth())
  const dayAdj = now.getDate() >= from.getDate() ? 0 : -1
  return Math.max(1, months + dayAdj).toString()
}

export default function Calculator() {
  const [form, setForm]           = useState({ principal: '', annualRate: '', tenureMonths: '', type: 'SIMPLE' })
  const [fromDate, setFromDate]   = useState('')
  const [formErrors, setFormErrors] = useState({})
  const [result, setResult]       = useState(null)
  const [loading, setLoading]     = useState(false)
  const [apiError, setApiError]   = useState(null)

  const setField = (e) => {
    const { name, value } = e.target
    setForm(p => ({ ...p, [name]: value }))
    setResult(null)
    if (formErrors[name]) setFormErrors(p => ({ ...p, [name]: '' }))
  }

  const handleFromDate = (e) => {
    const val = e.target.value
    setFromDate(val)
    setResult(null)
    const months = monthsBetween(val)
    if (months) {
      setForm(p => ({ ...p, tenureMonths: months }))
      setFormErrors(p => ({ ...p, tenureMonths: '' }))
    }
  }

  const clearFromDate = () => { setFromDate(''); setResult(null) }

  const setType = (type) => { setForm(p => ({ ...p, type })); setResult(null) }

  const handleCalculate = async (e) => {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length) { setFormErrors(errs); return }
    setLoading(true); setApiError(null)
    try {
      const data = await calculatorService.calculateInterest({ principal: Number(form.principal), annualRate: Number(form.annualRate), tenureMonths: Number(form.tenureMonths), type: form.type })
      setResult(data)
    } catch {
      setApiError('Calculation failed. Check your inputs and try again.')
    } finally {
      setLoading(false)
    }
  }

  const tabBtn = (active) => ({ padding: '7px 22px', border: 'none', borderRadius: '7px', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer', background: active ? 'var(--accent)' : 'transparent', color: active ? '#fff' : 'var(--text-secondary)', transition: 'background 0.15s, color 0.15s' })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '760px' }}>

      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Interest Calculator</h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Compare simple and compound interest on any loan or investment</p>
      </div>

      {/* Input card */}
      <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '28px', boxShadow: 'var(--shadow-sm)' }}>

        {/* Type toggle */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>Interest Type</p>
          <div style={{ display: 'inline-flex', background: '#f3f4f6', borderRadius: '10px', padding: '3px', gap: '2px' }}>
            <button style={tabBtn(form.type === 'SIMPLE')}   onClick={() => setType('SIMPLE')}>Simple</button>
            <button style={tabBtn(form.type === 'COMPOUND')} onClick={() => setType('COMPOUND')}>Compound</button>
          </div>
        </div>

        {/* From-date shortcut */}
        <div style={{ marginBottom: '22px', background: '#f8f7ff', borderRadius: '10px', padding: '16px 18px', border: '1px solid #e0d9f9' }}>
          <p style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
            Calculate from a specific date
          </p>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Date money was taken / given
              </label>
              <input type="date" value={fromDate} onChange={handleFromDate} max={new Date().toISOString().slice(0,10)}
                style={{ ...input, fontSize: '0.9rem' }} />
            </div>
            {fromDate && (
              <div style={{ textAlign: 'center', minWidth: '120px' }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Tenure auto-set to</p>
                <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent)' }}>{form.tenureMonths} months</p>
                <button type="button" onClick={clearFromDate} style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', marginTop: '2px' }}>clear</button>
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleCalculate}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', marginBottom: '24px' }}>
            <Field label="Principal *" hint="₹">
              <input name="principal" type="number" min="0" step="1" value={form.principal} onChange={setField} style={formErrors.principal ? inputErr : input} placeholder="e.g. 100000" />
              <FieldErr msg={formErrors.principal} />
            </Field>
            <Field label="Annual Rate *" hint="% per annum">
              <input name="annualRate" type="number" min="0" step="0.01" value={form.annualRate} onChange={setField} style={formErrors.annualRate ? inputErr : input} placeholder="e.g. 12" />
              <FieldErr msg={formErrors.annualRate} />
            </Field>
            <Field label={fromDate ? 'Tenure (auto from date)' : 'Tenure *'} hint="months">
              <input name="tenureMonths" type="number" min="1" step="1" value={form.tenureMonths} onChange={setField} style={{ ...(formErrors.tenureMonths ? inputErr : input), background: fromDate ? '#f0f0ff' : undefined }} placeholder="e.g. 24" />
              <FieldErr msg={formErrors.tenureMonths} />
            </Field>
          </div>

          {apiError && <p style={{ color: '#dc2626', fontSize: '0.85rem', marginBottom: '16px' }}>⚠ {apiError}</p>}

          <button type="submit" style={btnPrimary} disabled={loading}>{loading ? 'Calculating…' : 'Calculate'}</button>
        </form>
      </div>

      {/* Results */}
      {result && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
            <ResultCard label="Total Interest" value={fmt(result.totalInterest)} accent="#f59e0b" sub={`${result.percentInterest}% of principal`} />
            <ResultCard label="Total Payable"  value={fmt(result.totalPayable)}  accent="var(--accent)" />
            <ResultCard label="Monthly EMI"    value={fmt(result.monthlyEmi)}    accent="#34d399" sub={`for ${form.tenureMonths} months`} />
            <ResultCard label="Interest %"     value={`${result.percentInterest}%`} accent="#818cf8" sub="of principal amount" />
          </div>
          <StackedBar principal={Number(form.principal)} interest={Number(result.totalInterest)} totalPayable={Number(result.totalPayable)} />
        </>
      )}
    </div>
  )
}
