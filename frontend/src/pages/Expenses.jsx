import { useEffect, useState } from 'react'
import { expenseService } from '../api/expenseService'
import client from '../api/client'

const fmt = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val ?? 0)

const fmtDate = (str) => {
  if (!str) return '—'
  const [y, m, d] = str.split('T')[0].split('-')
  return `${d} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(m) - 1]} ${y}`
}

const EMPTY_FORM = { categoryId: '', amount: '', expenseDate: '', note: '' }

// ── Shared styles ──────────────────────────────────────────────────────────────
const input = { width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.875rem', color: 'var(--text-primary)', background: 'var(--white)', outline: 'none' }
const inputErr = { ...input, borderColor: '#f87171' }
const btnPrimary = { padding: '9px 20px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }
const btnGhost   = { padding: '9px 20px', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer' }
const btnDanger  = { padding: '9px 20px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }
const thStyle    = { textAlign: 'left', padding: '11px 16px', fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }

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

function Field({ label, style, children }) {
  return (
    <div style={style}>
      <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>
      {children}
    </div>
  )
}

// ── Validation ─────────────────────────────────────────────────────────────────
function validate(d) {
  const e = {}
  if (!d.categoryId) e.categoryId = 'Category is required'
  if (!d.amount) e.amount = 'Amount is required'
  else if (Number(d.amount) <= 0) e.amount = 'Amount must be greater than 0'
  if (!d.expenseDate) e.expenseDate = 'Date is required'
  return e
}

// ── Delete modal ───────────────────────────────────────────────────────────────
function DeleteModal({ target, deleting, onConfirm, onCancel }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '28px 32px', maxWidth: '380px', width: '90%', boxShadow: 'var(--shadow)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '8px' }}>Delete Expense?</h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
          <strong>{target.categoryName}</strong> — {fmt(target.amount)} on {fmtDate(target.expenseDate)}.
          <br />This cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button style={btnGhost} onClick={onCancel}>Cancel</button>
          <button style={btnDanger} onClick={onConfirm} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete'}</button>
        </div>
      </div>
    </div>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function Expenses() {
  const [expenses, setExpenses]         = useState([])
  const [categories, setCategories]     = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState(null)
  const [filters, setFilters]           = useState({ categoryId: '', startDate: '', endDate: '' })
  const [showForm, setShowForm]         = useState(false)
  const [editing, setEditing]           = useState(null)
  const [formData, setFormData]         = useState(EMPTY_FORM)
  const [formErrors, setFormErrors]     = useState({})
  const [submitting, setSubmitting]     = useState(false)
  const [submitError, setSubmitError]   = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting]         = useState(false)

  const fetchExpenses = (f = filters) => {
    const params = {}
    if (f.categoryId) params.categoryId = f.categoryId
    if (f.startDate)  params.startDate  = f.startDate
    if (f.endDate)    params.endDate    = f.endDate
    return expenseService.getAll(params).then(setExpenses)
  }

  useEffect(() => {
    Promise.all([
      client.get('/categories').then(r => r.data),
      expenseService.getAll({}),
    ]).then(([cats, exps]) => {
      setCategories(cats)
      setExpenses(exps)
    }).catch(() => setError('Failed to load data. Make sure the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  // ── Form helpers ──
  const openAdd = () => {
    setEditing(null); setFormData(EMPTY_FORM); setFormErrors({}); setSubmitError(null); setShowForm(true)
  }
  const openEdit = (exp) => {
    const cat = categories.find(c => c.name === exp.categoryName)
    setEditing(exp)
    setFormData({ categoryId: cat?.id ?? '', amount: exp.amount, expenseDate: exp.expenseDate, note: exp.note ?? '' })
    setFormErrors({}); setSubmitError(null); setShowForm(true)
  }
  const closeForm = () => { setShowForm(false); setEditing(null); setFormErrors({}) }

  const handleField = (e) => {
    const { name, value } = e.target
    setFormData(p => ({ ...p, [name]: value }))
    if (formErrors[name]) setFormErrors(p => ({ ...p, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(formData)
    if (Object.keys(errs).length) { setFormErrors(errs); return }
    setSubmitting(true); setSubmitError(null)
    const payload = { categoryId: Number(formData.categoryId), amount: Number(formData.amount), expenseDate: formData.expenseDate, note: formData.note || null }
    try {
      editing ? await expenseService.update(editing.id, payload) : await expenseService.create(payload)
      closeForm()
      await fetchExpenses()
    } catch {
      setSubmitError('Failed to save expense. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // ── Delete helpers ──
  const handleDelete = async () => {
    setDeleting(true)
    try {
      await expenseService.deleteById(deleteTarget.id)
      setDeleteTarget(null)
      await fetchExpenses()
    } catch {
      setError('Failed to delete expense.')
    } finally {
      setDeleting(false)
    }
  }

  const applyFilters = () => {
    setLoading(true)
    fetchExpenses().catch(() => setError('Failed to load expenses.')).finally(() => setLoading(false))
  }
  const clearFilters = () => {
    const reset = { categoryId: '', startDate: '', endDate: '' }
    setFilters(reset); setLoading(true)
    expenseService.getAll({}).then(setExpenses).catch(() => setError('Failed to load expenses.')).finally(() => setLoading(false))
  }

  // ── Render ──
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Expenses</h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Track your daily spending</p>
        </div>
        <button style={btnPrimary} onClick={openAdd}>+ Add Expense</button>
      </div>

      {/* Page-level error */}
      <ErrorBanner msg={error} onClose={() => setError(null)} />

      {/* Add / Edit form */}
      {showForm && (
        <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '24px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>{editing ? 'Edit Expense' : 'New Expense'}</h2>
            <button onClick={closeForm} style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--text-secondary)', lineHeight: 1, padding: '0 4px' }}>×</button>
          </div>
          {submitError && <ErrorBanner msg={submitError} onClose={() => setSubmitError(null)} />}
          <form onSubmit={handleSubmit} style={{ marginTop: submitError ? '16px' : 0 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '20px' }}>
              <Field label="Category *">
                <select name="categoryId" value={formData.categoryId} onChange={handleField} style={formErrors.categoryId ? inputErr : input}>
                  <option value="">Select…</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <FieldErr msg={formErrors.categoryId} />
              </Field>
              <Field label="Amount (₹) *">
                <input name="amount" type="number" min="0" step="0.01" value={formData.amount} onChange={handleField} style={formErrors.amount ? inputErr : input} placeholder="0.00" />
                <FieldErr msg={formErrors.amount} />
              </Field>
              <Field label="Date *">
                <input name="expenseDate" type="date" value={formData.expenseDate} onChange={handleField} style={formErrors.expenseDate ? inputErr : input} />
                <FieldErr msg={formErrors.expenseDate} />
              </Field>
              <Field label="Note">
                <input name="note" type="text" value={formData.note} onChange={handleField} style={input} placeholder="Optional" />
              </Field>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" style={btnPrimary} disabled={submitting}>{submitting ? 'Saving…' : editing ? 'Update' : 'Create'}</button>
              <button type="button" style={btnGhost} onClick={closeForm}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Filter bar */}
      <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '16px 20px', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'flex-end', gap: '14px', flexWrap: 'wrap' }}>
        <Field label="Category" style={{ minWidth: '160px' }}>
          <select value={filters.categoryId} onChange={e => setFilters(p => ({ ...p, categoryId: e.target.value }))} style={input}>
            <option value="">All categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="From" style={{ minWidth: '148px' }}>
          <input type="date" value={filters.startDate} onChange={e => setFilters(p => ({ ...p, startDate: e.target.value }))} style={input} />
        </Field>
        <Field label="To" style={{ minWidth: '148px' }}>
          <input type="date" value={filters.endDate} onChange={e => setFilters(p => ({ ...p, endDate: e.target.value }))} style={input} />
        </Field>
        <button style={btnPrimary} onClick={applyFilters}>Apply</button>
        <button style={btnGhost} onClick={clearFilters}>Clear</button>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        {loading ? <Spinner /> : expenses.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <p style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '4px' }}>No expenses found</p>
            <p style={{ fontSize: '0.85rem' }}>Try adjusting your filters or add a new expense.</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr>
                <th style={thStyle}>Date</th>
                <th style={thStyle}>Category</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Amount</th>
                <th style={thStyle}>Note</th>
                <th style={{ ...thStyle, textAlign: 'right' }}></th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp, i) => (
                <tr key={exp.id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 1 ? '#fafafa' : 'transparent' }}>
                  <td style={{ padding: '11px 16px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{fmtDate(exp.expenseDate)}</td>
                  <td style={{ padding: '11px 16px' }}>
                    <span style={{ background: 'rgba(124,58,237,0.08)', color: 'var(--accent)', padding: '2px 10px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 600 }}>
                      {exp.categoryName}
                    </span>
                  </td>
                  <td style={{ padding: '11px 16px', textAlign: 'right', fontWeight: 600 }}>{fmt(exp.amount)}</td>
                  <td style={{ padding: '11px 16px', color: 'var(--text-secondary)', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{exp.note || '—'}</td>
                  <td style={{ padding: '11px 16px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button onClick={() => openEdit(exp)} style={{ ...btnGhost, padding: '5px 14px', fontSize: '0.78rem', marginRight: '8px' }}>Edit</button>
                    <button onClick={() => setDeleteTarget(exp)} style={{ padding: '5px 14px', fontSize: '0.78rem', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer', fontWeight: 600 }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Delete modal */}
      {deleteTarget && (
        <DeleteModal target={deleteTarget} deleting={deleting} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
      )}
    </div>
  )
}
