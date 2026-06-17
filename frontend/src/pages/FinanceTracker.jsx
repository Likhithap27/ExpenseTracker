import { useEffect, useState } from 'react'
import { financeService } from '../api/financeService'
import { paymentService } from '../api/paymentService'

const fmt = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val ?? 0)

const fmtDate = (str) => {
  if (!str) return '—'
  const [y, m, d] = str.split('T')[0].split('-')
  return `${d} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(m) - 1]} ${y}`
}

const today = () => new Date().toISOString().slice(0, 10)
const RECORD_TYPES = ['LOAN', 'CREDIT_CARD', 'EMI', 'LENT_OUT', 'FRIEND_OWES']
const EMPTY_RECORD  = { title: '', partyName: '', direction: 'PAYABLE', recordType: '', principal: '', interestRate: '', tenureMonths: '', startDate: '', dueDate: '', note: '' }
const EMPTY_PAYMENT = { amount: '', paymentDate: today(), paymentMode: '', note: '' }

// ── Shared styles ──────────────────────────────────────────────────────────────
const input    = { width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.875rem', color: 'var(--text-primary)', background: 'var(--white)', outline: 'none' }
const inputErr = { ...input, borderColor: '#f87171' }
const btnPrimary = { padding: '8px 18px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }
const btnGhost   = { padding: '8px 18px', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.82rem', fontWeight: 500, cursor: 'pointer' }
const btnSm = (bg, color) => ({ padding: '5px 12px', background: bg, color, border: 'none', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' })

const STATUS_STYLE = { ACTIVE: { background: '#dcfce7', color: '#15803d' }, OVERDUE: { background: '#fee2e2', color: '#dc2626' }, SETTLED: { background: '#e0e7ff', color: '#4338ca' } }
const TYPE_COLORS  = { LOAN: ['#fef9c3','#854d0e'], CREDIT_CARD: ['#fee2e2','#b91c1c'], EMI: ['#dbeafe','#1d4ed8'], LENT_OUT: ['#dcfce7','#15803d'], FRIEND_OWES: ['#f3e8ff','#7e22ce'] }

// ── Tiny helpers ───────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px' }}>
      <svg width="32" height="32" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="14" fill="none" stroke="var(--border)" strokeWidth="3" />
        <circle cx="18" cy="18" r="14" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeDasharray="22 66">
          <animateTransform attributeName="transform" type="rotate" from="0 18 18" to="360 18 18" dur="0.75s" repeatCount="indefinite" />
        </circle>
      </svg>
    </div>
  )
}

function ErrorBanner({ msg, onClose }) {
  if (!msg) return null
  return (
    <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 'var(--radius)', padding: '12px 16px', color: '#dc2626', fontSize: '0.875rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
      <span>⚠ {msg}</span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', fontSize: '1.2rem', lineHeight: 1 }}>×</button>
    </div>
  )
}

function FieldErr({ msg }) {
  if (!msg) return null
  return <span style={{ color: '#dc2626', fontSize: '0.72rem', marginTop: '4px', display: 'block' }}>{msg}</span>
}

function Field({ label, children, style }) {
  return (
    <div style={style}>
      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>
      {children}
    </div>
  )
}

// ── Validation ─────────────────────────────────────────────────────────────────
function validateRecord(d) {
  const e = {}
  if (!d.title.trim()) e.title = 'Title is required'
  if (!d.recordType)   e.recordType = 'Record type is required'
  if (!d.principal)    e.principal = 'Principal is required'
  else if (Number(d.principal) <= 0) e.principal = 'Must be greater than 0'
  return e
}
function validatePayment(d) {
  const e = {}
  if (!d.amount) e.amount = 'Amount is required'
  else if (Number(d.amount) <= 0) e.amount = 'Must be greater than 0'
  if (!d.paymentDate) e.paymentDate = 'Date is required'
  return e
}

// ── Confirm modal ──────────────────────────────────────────────────────────────
function ConfirmModal({ title, body, confirmLabel, danger, loading, onConfirm, onCancel }) {
  const btn = danger ? { ...btnPrimary, background: '#dc2626' } : btnPrimary
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '28px 32px', maxWidth: '380px', width: '90%', boxShadow: 'var(--shadow)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '8px' }}>{title}</h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>{body}</p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button style={btnGhost} onClick={onCancel}>Cancel</button>
          <button style={btn} onClick={onConfirm} disabled={loading}>{loading ? 'Please wait…' : confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}

// ── Progress bar ───────────────────────────────────────────────────────────────
function ProgressBar({ pct }) {
  const clamped = Math.min(100, Math.max(0, pct || 0))
  const color = clamped >= 100 ? '#16a34a' : clamped >= 60 ? '#f59e0b' : 'var(--accent)'
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '5px' }}>
        <span>Progress</span>
        <span style={{ fontWeight: 700, color }}>{clamped.toFixed(1)}%</span>
      </div>
      <div style={{ background: 'var(--border)', borderRadius: '999px', height: '6px', overflow: 'hidden' }}>
        <div style={{ width: `${clamped}%`, height: '100%', background: color, borderRadius: '999px', transition: 'width 0.3s' }} />
      </div>
    </div>
  )
}

// ── Record card ────────────────────────────────────────────────────────────────
function RecordCard({ rec, onLogPayment, onViewPayments, onSettle, onDelete }) {
  const statusStyle = STATUS_STYLE[rec.status] ?? {}
  const [typeBg, typeFg] = TYPE_COLORS[rec.recordType] ?? ['#f3f4f6', '#374151']

  return (
    <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '20px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{rec.title}</h3>
          {rec.partyName && <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{rec.partyName}</p>}
        </div>
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <span style={{ background: typeBg, color: typeFg, padding: '2px 8px', borderRadius: '6px', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.03em' }}>{rec.recordType?.replace('_', ' ')}</span>
          <span style={{ ...statusStyle, padding: '2px 8px', borderRadius: '6px', fontSize: '0.68rem', fontWeight: 700 }}>{rec.status}</span>
        </div>
      </div>

      <ProgressBar pct={rec.percentagePaid} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        {[['Principal', fmt(rec.principal), null], ['Amount Paid', fmt(rec.amountPaid), '#16a34a'], ['Amount Left', fmt(rec.amountLeft), rec.amountLeft > 0 ? '#dc2626' : '#16a34a'], ['Due Date', fmtDate(rec.dueDate), null]].map(([lbl, val, clr]) => (
          <div key={lbl} style={{ background: '#f9fafb', borderRadius: '8px', padding: '10px 12px' }}>
            <p style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '3px' }}>{lbl}</p>
            <p style={{ fontSize: '0.9rem', fontWeight: 700, color: clr ?? 'var(--text-primary)' }}>{val}</p>
          </div>
        ))}
      </div>

      {rec.emiAmount && (
        <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          EMI: <strong style={{ color: 'var(--text-primary)' }}>{fmt(rec.emiAmount)}/mo</strong>
          {rec.tenureMonths && <> &nbsp;·&nbsp; {rec.tenureMonths} months</>}
          {rec.interestRate && <> &nbsp;·&nbsp; {rec.interestRate}% p.a.</>}
        </p>
      )}

      {rec.interestRate > 0 && rec.status !== 'SETTLED' && (
        <div style={{ background: '#fffbeb', borderRadius: '8px', padding: '12px 14px', border: '1px solid #fde68a' }}>
          <p style={{ fontSize: '0.65rem', fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
            Interest Accrued · {rec.daysElapsed ?? 0} days elapsed
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div>
              <p style={{ fontSize: '0.65rem', color: '#a16207', marginBottom: '2px' }}>Accrued Interest</p>
              <p style={{ fontSize: '0.9rem', fontWeight: 700, color: '#d97706' }}>{fmt(rec.accruedInterest)}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.65rem', color: '#a16207', marginBottom: '2px' }}>Total Outstanding</p>
              <p style={{ fontSize: '0.9rem', fontWeight: 700, color: '#dc2626' }}>{fmt(rec.totalOutstanding)}</p>
            </div>
          </div>
          {rec.startDate && (
            <p style={{ fontSize: '0.65rem', color: '#a16207', marginTop: '6px' }}>Since {fmtDate(rec.startDate)} · {rec.interestRate}% p.a. simple interest</p>
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', paddingTop: '4px', borderTop: '1px solid var(--border)' }}>
        <button style={btnSm('rgba(124,58,237,0.1)', 'var(--accent)')} onClick={() => onLogPayment(rec)}>Log Payment</button>
        <button style={btnSm('#f3f4f6', '#374151')} onClick={() => onViewPayments(rec)}>View Payments</button>
        {rec.status !== 'SETTLED' && <button style={btnSm('#dcfce7', '#15803d')} onClick={() => onSettle(rec)}>Mark Settled</button>}
        <button style={{ ...btnSm('#fee2e2', '#dc2626'), marginLeft: 'auto' }} onClick={() => onDelete(rec)}>Delete</button>
      </div>
    </div>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function FinanceTracker() {
  const [records, setRecords]           = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState(null)
  const [activeTab, setActiveTab]       = useState('PAYABLE')
  const [showAddForm, setShowAddForm]   = useState(false)
  const [formData, setFormData]         = useState(EMPTY_RECORD)
  const [formErrors, setFormErrors]     = useState({})
  const [submitting, setSubmitting]     = useState(false)
  const [submitError, setSubmitError]   = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting]         = useState(false)
  const [settleTarget, setSettleTarget] = useState(null)
  const [settling, setSettling]         = useState(false)
  const [logTarget, setLogTarget]       = useState(null)
  const [paymentForm, setPaymentForm]   = useState(EMPTY_PAYMENT)
  const [pmtErrors, setPmtErrors]       = useState({})
  const [loggingPmt, setLoggingPmt]     = useState(false)
  const [pmtSubmitErr, setPmtSubmitErr] = useState(null)
  const [viewTarget, setViewTarget]     = useState(null)
  const [payments, setPayments]         = useState([])
  const [loadingPmts, setLoadingPmts]   = useState(false)

  const fetchRecords = () =>
    financeService.getAll({}).then(setRecords).catch(() => setError('Failed to load records.')).finally(() => setLoading(false))

  useEffect(() => { fetchRecords() }, [])

  const visible = records.filter(r => r.direction === activeTab)

  // ── Add form ──
  const openAdd = () => {
    setFormData({ ...EMPTY_RECORD, direction: activeTab }); setFormErrors({}); setSubmitError(null); setShowAddForm(true)
  }
  const closeAdd = () => { setShowAddForm(false); setFormErrors({}) }

  const handleRecordField = (e) => {
    const { name, value } = e.target
    setFormData(p => ({ ...p, [name]: value }))
    if (formErrors[name]) setFormErrors(p => ({ ...p, [name]: '' }))
  }

  const handleAddSubmit = async (e) => {
    e.preventDefault()
    const errs = validateRecord(formData)
    if (Object.keys(errs).length) { setFormErrors(errs); return }
    setSubmitting(true); setSubmitError(null)
    const payload = {
      title: formData.title, partyName: formData.partyName || null,
      direction: formData.direction, recordType: formData.recordType,
      principal: Number(formData.principal),
      interestRate: formData.interestRate ? Number(formData.interestRate) : null,
      tenureMonths: formData.tenureMonths ? Number(formData.tenureMonths) : null,
      startDate: formData.startDate || null,
      dueDate: formData.dueDate || null, note: formData.note || null,
    }
    try {
      await financeService.create(payload); closeAdd(); setLoading(true); await fetchRecords()
    } catch {
      setSubmitError('Failed to create record. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // ── Delete ──
  const handleDelete = async () => {
    setDeleting(true)
    try {
      await financeService.deleteById(deleteTarget.id); setDeleteTarget(null); setLoading(true); await fetchRecords()
    } catch { setError('Failed to delete record.') } finally { setDeleting(false) }
  }

  // ── Settle ──
  const handleSettle = async () => {
    setSettling(true)
    try {
      await financeService.settle(settleTarget.id); setSettleTarget(null); await fetchRecords()
    } catch { setError('Failed to mark record as settled.') } finally { setSettling(false) }
  }

  // ── Log Payment ──
  const openLogPayment = (rec) => { setLogTarget(rec); setPaymentForm(EMPTY_PAYMENT); setPmtErrors({}); setPmtSubmitErr(null) }
  const handlePaymentField = (e) => {
    const { name, value } = e.target
    setPaymentForm(p => ({ ...p, [name]: value }))
    if (pmtErrors[name]) setPmtErrors(p => ({ ...p, [name]: '' }))
  }
  const handleLogPayment = async (e) => {
    e.preventDefault()
    const errs = validatePayment(paymentForm)
    if (Object.keys(errs).length) { setPmtErrors(errs); return }
    setLoggingPmt(true); setPmtSubmitErr(null)
    try {
      await paymentService.create({ financeRecordId: logTarget.id, amount: Number(paymentForm.amount), paymentDate: paymentForm.paymentDate, paymentMode: paymentForm.paymentMode || null, note: paymentForm.note || null })
      setLogTarget(null); setLoading(true); await fetchRecords()
    } catch { setPmtSubmitErr('Failed to log payment.') } finally { setLoggingPmt(false) }
  }

  // ── View Payments ──
  const openViewPayments = (rec) => {
    setViewTarget(rec); setPayments([]); setLoadingPmts(true)
    paymentService.getByRecordId(rec.id).then(setPayments).catch(() => setError('Failed to load payments.')).finally(() => setLoadingPmts(false))
  }
  const handleDeletePayment = async (pmtId) => {
    try {
      await paymentService.deleteById(pmtId)
      setPayments(p => p.filter(x => x.id !== pmtId))
      setLoading(true); financeService.getAll({}).then(setRecords).finally(() => setLoading(false))
    } catch { setError('Failed to delete payment.') }
  }

  const tabStyle = (active) => ({ padding: '8px 24px', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer', background: active ? 'var(--accent)' : 'transparent', color: active ? '#fff' : 'var(--text-secondary)', transition: 'background 0.15s, color 0.15s' })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Finance Tracker</h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Loans, EMIs, credit cards, and money lent out</p>
        </div>
        <button style={btnPrimary} onClick={openAdd}>+ Add Record</button>
      </div>

      {/* Page error */}
      <ErrorBanner msg={error} onClose={() => setError(null)} />

      {/* Tabs */}
      <div style={{ background: 'var(--white)', borderRadius: '12px', padding: '4px', display: 'inline-flex', gap: '2px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
        <button style={tabStyle(activeTab === 'PAYABLE')}    onClick={() => setActiveTab('PAYABLE')}>Payable</button>
        <button style={tabStyle(activeTab === 'RECEIVABLE')} onClick={() => setActiveTab('RECEIVABLE')}>Receivable</button>
      </div>

      {/* Add Record form */}
      {showAddForm && (
        <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '24px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>New Finance Record</h2>
            <button onClick={closeAdd} style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--text-secondary)', lineHeight: 1 }}>×</button>
          </div>
          {submitError && <div style={{ marginBottom: '16px' }}><ErrorBanner msg={submitError} onClose={() => setSubmitError(null)} /></div>}
          <form onSubmit={handleAddSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '16px' }}>
              <Field label="Title *" style={{ gridColumn: '1 / 3' }}>
                <input name="title" value={formData.title} onChange={handleRecordField} style={formErrors.title ? inputErr : input} placeholder="e.g. HDFC Personal Loan" />
                <FieldErr msg={formErrors.title} />
              </Field>
              <Field label="Party Name">
                <input name="partyName" value={formData.partyName} onChange={handleRecordField} style={input} placeholder="Bank / person name" />
              </Field>
              <Field label="Direction">
                <select name="direction" value={formData.direction} onChange={handleRecordField} style={input}>
                  <option value="PAYABLE">Payable</option>
                  <option value="RECEIVABLE">Receivable</option>
                </select>
              </Field>
              <Field label="Record Type *">
                <select name="recordType" value={formData.recordType} onChange={handleRecordField} style={formErrors.recordType ? inputErr : input}>
                  <option value="">Select…</option>
                  {RECORD_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
                </select>
                <FieldErr msg={formErrors.recordType} />
              </Field>
              <Field label="Principal (₹) *">
                <input name="principal" type="number" min="0" step="0.01" value={formData.principal} onChange={handleRecordField} style={formErrors.principal ? inputErr : input} placeholder="0" />
                <FieldErr msg={formErrors.principal} />
              </Field>
              <Field label="Interest Rate (% p.a.)">
                <input name="interestRate" type="number" min="0" step="0.01" value={formData.interestRate} onChange={handleRecordField} style={input} placeholder="Optional" />
              </Field>
              <Field label="Tenure (months)">
                <input name="tenureMonths" type="number" min="1" step="1" value={formData.tenureMonths} onChange={handleRecordField} style={input} placeholder="Optional" />
              </Field>
              <Field label="Start Date" >
                <input name="startDate" type="date" value={formData.startDate} onChange={handleRecordField} style={input} />
              </Field>
              <Field label="Due Date">
                <input name="dueDate" type="date" value={formData.dueDate} onChange={handleRecordField} style={input} />
              </Field>
              <Field label="Note" style={{ gridColumn: '1 / -1' }}>
                <input name="note" value={formData.note} onChange={handleRecordField} style={input} placeholder="Optional note" />
              </Field>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" style={btnPrimary} disabled={submitting}>{submitting ? 'Saving…' : 'Create Record'}</button>
              <button type="button" style={btnGhost} onClick={closeAdd}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Cards grid */}
      {loading ? <Spinner /> : visible.length === 0 ? (
        <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '48px', textAlign: 'center', color: 'var(--text-secondary)', boxShadow: 'var(--shadow-sm)' }}>
          <p style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '4px' }}>No {activeTab.toLowerCase()} records</p>
          <p style={{ fontSize: '0.85rem' }}>Click &quot;+ Add Record&quot; to create your first one.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
          {visible.map(rec => (
            <RecordCard key={rec.id} rec={rec} onLogPayment={openLogPayment} onViewPayments={openViewPayments} onSettle={setSettleTarget} onDelete={setDeleteTarget} />
          ))}
        </div>
      )}

      {/* ── Log Payment modal ── */}
      {logTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '28px', width: '440px', maxWidth: '95%', boxShadow: 'var(--shadow)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Log Payment — <span style={{ color: 'var(--accent)' }}>{logTarget.title}</span></h3>
              <button onClick={() => setLogTarget(null)} style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--text-secondary)', lineHeight: 1 }}>×</button>
            </div>
            {pmtSubmitErr && <div style={{ marginBottom: '14px' }}><ErrorBanner msg={pmtSubmitErr} onClose={() => setPmtSubmitErr(null)} /></div>}
            <form onSubmit={handleLogPayment}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
                <Field label="Amount (₹) *">
                  <input name="amount" type="number" min="0" step="0.01" value={paymentForm.amount} onChange={handlePaymentField} style={pmtErrors.amount ? inputErr : input} placeholder="0" />
                  <FieldErr msg={pmtErrors.amount} />
                </Field>
                <Field label="Payment Date *">
                  <input name="paymentDate" type="date" value={paymentForm.paymentDate} onChange={handlePaymentField} style={pmtErrors.paymentDate ? inputErr : input} />
                  <FieldErr msg={pmtErrors.paymentDate} />
                </Field>
                <Field label="Payment Mode">
                  <input name="paymentMode" value={paymentForm.paymentMode} onChange={handlePaymentField} style={input} placeholder="UPI / Cash / NEFT…" />
                </Field>
                <Field label="Note">
                  <input name="note" value={paymentForm.note} onChange={handlePaymentField} style={input} placeholder="Optional" />
                </Field>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={btnPrimary} disabled={loggingPmt}>{loggingPmt ? 'Logging…' : 'Log Payment'}</button>
                <button type="button" style={btnGhost} onClick={() => setLogTarget(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── View Payments modal ── */}
      {viewTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '28px', width: '560px', maxWidth: '95%', maxHeight: '80vh', display: 'flex', flexDirection: 'column', boxShadow: 'var(--shadow)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexShrink: 0 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Payment History — <span style={{ color: 'var(--accent)' }}>{viewTarget.title}</span></h3>
              <button onClick={() => setViewTarget(null)} style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--text-secondary)', lineHeight: 1 }}>×</button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {loadingPmts ? <Spinner /> : payments.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '32px', fontSize: '0.875rem' }}>No payments logged yet.</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      {['Date', 'Amount', 'Mode', 'Note', ''].map(h => (
                        <th key={h} style={{ padding: '8px 12px 10px', textAlign: h === 'Amount' ? 'right' : 'left', fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p, i) => (
                      <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 1 ? '#fafafa' : 'transparent' }}>
                        <td style={{ padding: '9px 12px', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>{fmtDate(p.paymentDate)}</td>
                        <td style={{ padding: '9px 12px', textAlign: 'right', fontWeight: 600, color: '#15803d' }}>{fmt(p.amount)}</td>
                        <td style={{ padding: '9px 12px', color: 'var(--text-secondary)' }}>{p.paymentMode || '—'}</td>
                        <td style={{ padding: '9px 12px', color: 'var(--text-secondary)', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.note || '—'}</td>
                        <td style={{ padding: '9px 12px', textAlign: 'right' }}>
                          <button onClick={() => handleDeletePayment(p.id)} style={btnSm('#fee2e2', '#dc2626')}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Mark Settled confirm ── */}
      {settleTarget && (
        <ConfirmModal title="Mark as Settled?" body={`This will set "${settleTarget.title}" to SETTLED with today's date.`} confirmLabel="Mark Settled" danger={false} loading={settling} onConfirm={handleSettle} onCancel={() => setSettleTarget(null)} />
      )}

      {/* ── Delete confirm ── */}
      {deleteTarget && (
        <ConfirmModal title="Delete Finance Record?" body={`"${deleteTarget.title}" and all its payment logs will be permanently deleted.`} confirmLabel="Delete" danger loading={deleting} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
      )}
    </div>
  )
}
