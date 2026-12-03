export const CURRENCY = 'LKR'
export const CATEGORIES = [
  { id: 'food', label: 'Food & drink' },
  { id: 'transport', label: 'Transport' },
  { id: 'shopping', label: 'Shopping' },
  { id: 'bills', label: 'Bills' },
  { id: 'health', label: 'Health' },
  { id: 'other', label: 'Other' },
]

const STORAGE_KEY = 'pocketbudget.expenses.v1'
const READ_ERROR = 'Some saved expenses could not be read.'
const STORAGE_ERROR = 'Browser storage is unavailable. Expenses will last until this page reloads or closes.'

const wholeNumberFormat = new Intl.NumberFormat('en-LK')
const dateFormat = new Intl.DateTimeFormat('en-LK', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const monthFormat = new Intl.DateTimeFormat('en-LK', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export function localDate(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isMonth(value) {
  return /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(value)
}

export function isDate(value) {
  if (typeof value !== 'string' || !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function formatMonth(month) {
  return monthFormat.format(new Date(`${month}-01T00:00:00Z`))
}

export function formatDate(date) {
  return dateFormat.format(new Date(`${date}T00:00:00Z`))
}

export function categoryLabel(id) {
  return CATEGORIES.find((category) => category.id === id)?.label
}

export function parseAmount(value) {
  const amount = value.trim()
  if (!/^(?:\d+(?:[.,]\d{1,2})?|[.,]\d{1,2})$/.test(amount)) {
    return null
  }

  const [units, fraction = ''] = amount.split(/[.,]/)
  const cents = Number(units) * 100 + Number(fraction.padEnd(2, '0'))
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null
}

export function formatAmount(amountCents, grouped = true) {
  const cents = BigInt(amountCents)
  const units = cents / 100n
  const whole = grouped ? wholeNumberFormat.format(units) : units.toString()
  const fraction = String(cents % 100n).padStart(2, '0')
  return `${whole}.${fraction}`
}

function isExpense(expense) {
  return (
    expense !== null &&
    typeof expense === 'object' &&
    typeof expense.id === 'string' &&
    expense.id.length > 0 &&
    typeof expense.title === 'string' &&
    expense.title.trim().length > 0 &&
    Number.isSafeInteger(expense.amountCents) &&
    expense.amountCents > 0 &&
    Boolean(categoryLabel(expense.category)) &&
    isDate(expense.date)
  )
}

export function loadExpenses() {
  let saved
  try {
    saved = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return { expenses: [], storageIssue: STORAGE_ERROR }
  }

  if (saved === null) {
    return { expenses: [], storageIssue: '' }
  }

  try {
    const data = JSON.parse(saved)
    if (Array.isArray(data)) {
      const expenses = data.filter(isExpense)
      return { expenses, storageIssue: expenses.length === data.length ? '' : READ_ERROR }
    }
  } catch {
    // A malformed stored value is shown as a read error.
  }

  return { expenses: [], storageIssue: READ_ERROR }
}

export function saveExpenses(expenses) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
    return ''
  } catch {
    return STORAGE_ERROR
  }
}

export function summarizeExpenses(expenses) {
  const categories = Object.fromEntries(CATEGORIES.map(({ id }) => [id, 0n]))
  let total = 0n

  for (const expense of expenses) {
    const cents = BigInt(expense.amountCents)
    categories[expense.category] += cents
    total += cents
  }

  return { total, categories }
}

function csvField(value) {
  // Quoting preserves CSV structure. A leading apostrophe protects spreadsheet cells.
  const safe = /^[\t\r\n]|^\s*[=+@\uFF1D\uFF0B\uFF20\uFF0D-]/u.test(value) ? "'" + value : value
  return '"' + safe.replaceAll('"', '""') + '"'
}

export function expensesToCsv(expenses) {
  const rows = [['Title', `Amount (${CURRENCY})`, 'Category', 'Date']]

  for (const expense of expenses) {
    rows.push([
      expense.title,
      formatAmount(expense.amountCents, false),
      categoryLabel(expense.category),
      expense.date,
    ])
  }

  return rows.map((row) => row.map(csvField).join(',')).join('\r\n') + '\r\n'
}

export function downloadExpenses(expenses, month) {
  const csv = new Blob(['\uFEFF', expensesToCsv(expenses)], {
    type: 'text/csv;charset=utf-8',
  })
  const url = URL.createObjectURL(csv)
  const link = document.createElement('a')
  link.href = url
  link.download = `PocketBudget-${month}.csv`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
