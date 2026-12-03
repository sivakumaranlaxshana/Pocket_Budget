import { useEffect, useRef, useState } from 'react'
import ExpenseForm from './ExpenseForm.jsx'
import ExpenseHistory from './ExpenseHistory.jsx'
import { CategoryBreakdown, MonthlyTotal } from './SpendingOverview.jsx'
import {
  categoryLabel,
  downloadExpenses,
  formatAmount,
  formatMonth,
  isDate,
  isMonth,
  loadExpenses,
  localDate,
  parseAmount,
  saveExpenses,
  summarizeExpenses,
} from './expenses.js'

function newDraft() {
  return { title: '', amount: '', category: '', date: localDate() }
}

function matchesFilters(expense, search, category) {
  return (
    (!category || expense.category === category) &&
    expense.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())
  )
}

function DeleteDialog({ expense, onClose, onDelete }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (expense && !dialog.open) {
      dialog.showModal()
    }
  }, [expense])

  function confirmDelete() {
    dialogRef.current.close()
    onDelete(expense)
  }

  return (
    <dialog
      className="delete-dialog"
      ref={dialogRef}
      aria-labelledby="delete-heading"
      aria-describedby="delete-description"
      onClose={onClose}
    >
      <h2 id="delete-heading">Delete expense?</h2>
      <p id="delete-description"><strong>{expense?.title}</strong> will be removed from your history.</p>
      <form className="dialog-actions" method="dialog">
        <button className="button button-secondary" autoFocus>Cancel</button>
        <button className="button button-danger" type="button" onClick={confirmDelete}>
          Delete expense
        </button>
      </form>
    </dialog>
  )
}

export default function App() {
  const [{ expenses, storageIssue }, setStore] = useState(loadExpenses)
  const [month, setMonth] = useState(() => localDate().slice(0, 7))
  const [monthInput, setMonthInput] = useState(month)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [draft, setDraft] = useState(newDraft)
  const [errors, setErrors] = useState({})
  const [editingId, setEditingId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [notice, setNotice] = useState(null)
  const titleRef = useRef(null)
  const searchRef = useRef(null)

  const monthExpenses = expenses.filter((expense) => expense.date.slice(0, 7) === month)
  const summary = summarizeExpenses(monthExpenses)
  const visibleExpenses = monthExpenses
    .filter((expense) => matchesFilters(expense, search, category))
    .sort((a, b) => b.date.localeCompare(a.date))

  function changeMonth(event) {
    const value = event.target.value
    setMonthInput(value)
    if (isMonth(value)) {
      setMonth(value)
    }
  }

  function changeDraft(event) {
    const { name, value } = event.target
    setDraft((previous) => ({ ...previous, [name]: value }))
    if (errors[name]) {
      setErrors((previous) => ({ ...previous, [name]: undefined }))
    }
    if (notice?.area === 'form') {
      setNotice(null)
    }
  }

  function resetForm() {
    setDraft(newDraft())
    setEditingId(null)
    setErrors({})
  }

  function commitExpenses(nextExpenses, area, message) {
    const issue = saveExpenses(nextExpenses)
    setStore({ expenses: nextExpenses, storageIssue: issue })
    setNotice({ area, message: issue ? 'Changes kept for this session.' : message })
  }

  function submitExpense(event) {
    event.preventDefault()
    const title = draft.title.trim()
    const amountCents = parseAmount(draft.amount)
    const nextErrors = {}

    if (!title) nextErrors.title = 'Enter a title.'
    if (amountCents === null) {
      nextErrors.amount = 'Enter a positive amount with up to two decimal places.'
    }
    if (!isDate(draft.date)) nextErrors.date = 'Enter a valid date.'
    if (!categoryLabel(draft.category)) nextErrors.category = 'Choose a category.'

    const firstError = Object.keys(nextErrors)[0]
    if (firstError) {
      setErrors(nextErrors)
      const control = event.currentTarget.elements.namedItem(firstError)
      window.requestAnimationFrame(() => control.focus())
      return
    }

    const expense = {
      id: editingId ?? window.crypto.getRandomValues(new Uint32Array(4)).join('-'),
      title,
      amountCents,
      category: draft.category,
      date: draft.date,
    }

    const nextExpenses = editingId
      ? expenses.map((entry) => entry.id === editingId ? expense : entry)
      : [expense, ...expenses]

    commitExpenses(nextExpenses, 'form', editingId ? 'Expense updated.' : 'Expense added.')

    const expenseMonth = expense.date.slice(0, 7)
    setMonth(expenseMonth)
    setMonthInput(expenseMonth)
    if (!matchesFilters(expense, search, category)) {
      setSearch('')
      setCategory('')
    }
    resetForm()
  }

  function editExpense(expense) {
    setDraft({
      title: expense.title,
      amount: formatAmount(expense.amountCents, false),
      category: expense.category,
      date: expense.date,
    })
    setEditingId(expense.id)
    setErrors({})
    setNotice(null)
    titleRef.current.focus()
  }

  function cancelEdit() {
    resetForm()
    titleRef.current.focus()
  }

  function requestDelete(expense) {
    setNotice(null)
    setDeleteTarget(expense)
  }

  function deleteExpense(expense) {
    const nextExpenses = expenses.filter((entry) => entry.id !== expense.id)
    commitExpenses(nextExpenses, 'history', 'Expense deleted.')
    if (expense.id === editingId) {
      resetForm()
    }
    window.requestAnimationFrame(() => searchRef.current.focus({ preventScroll: true }))
  }

  function clearFilters() {
    setSearch('')
    setCategory('')
    searchRef.current.focus()
  }

  function exportCsv() {
    downloadExpenses(visibleExpenses, month)
    const count = visibleExpenses.length
    setNotice({
      area: 'history',
      message: `CSV exported with ${count} ${count === 1 ? 'expense' : 'expenses'}.`,
    })
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header">
        <div className="header-content">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true" />
            <span>Pocket<span className="brand-accent">Budget</span></span>
          </div>
          {!storageIssue && <p className="storage-label">Saved in this browser</p>}
        </div>
      </header>

      <main className="page" id="main-content" tabIndex={-1}>
        <div className="page-heading">
          <h1>Expenses</h1>
          <div className="field month-field">
            <label htmlFor="month">Month</label>
            <input
              id="month"
              type="month"
              value={monthInput}
              min="0001-01"
              max="9999-12"
              placeholder="YYYY-MM"
              onChange={changeMonth}
              onBlur={() => setMonthInput(month)}
            />
          </div>
        </div>

        <div role="alert" aria-atomic="true">
          {storageIssue && <p className="storage-error">{storageIssue}</p>}
        </div>

        <div className="dashboard">
          <MonthlyTotal summary={summary} monthLabel={formatMonth(month)} count={monthExpenses.length} />
          <CategoryBreakdown summary={summary} />
          <ExpenseForm
            draft={draft}
            errors={errors}
            editing={editingId !== null}
            notice={notice?.area === 'form' ? notice.message : null}
            titleRef={titleRef}
            onChange={changeDraft}
            onSubmit={submitExpense}
            onCancel={cancelEdit}
          />
          <ExpenseHistory
            expenses={visibleExpenses}
            monthCount={monthExpenses.length}
            search={search}
            searchRef={searchRef}
            category={category}
            notice={notice?.area === 'history' ? notice.message : null}
            onSearch={setSearch}
            onCategory={setCategory}
            onClear={clearFilters}
            onEdit={editExpense}
            onDelete={requestDelete}
            onExport={exportCsv}
          />
        </div>
      </main>

      <DeleteDialog
        expense={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onDelete={deleteExpense}
      />
    </>
  )
}
