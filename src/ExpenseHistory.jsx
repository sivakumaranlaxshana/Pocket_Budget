import { CATEGORIES, CURRENCY, categoryLabel, formatAmount, formatDate } from './expenses.js'

function ExpenseRow({ expense, onEdit, onDelete }) {
  return (
    <li className="expense-row expense-columns">
      <div className="expense-info">
        <span className="expense-title">{expense.title}</span>
        <span className="category-chip" data-category={expense.category}>
          <span className="category-dot" aria-hidden="true" />
          {categoryLabel(expense.category)}
        </span>
      </div>
      <time className="expense-date" dateTime={expense.date}>{formatDate(expense.date)}</time>
      <span className="expense-amount">{formatAmount(expense.amountCents)} {CURRENCY}</span>
      <div className="item-actions">
        <button
          className="button item-button"
          type="button"
          onClick={() => onEdit(expense)}
          aria-label={`Edit ${expense.title}`}
        >
          Edit
        </button>
        <button
          className="button item-button delete-button"
          type="button"
          onClick={() => onDelete(expense)}
          aria-label={`Delete ${expense.title}`}
        >
          Delete
        </button>
      </div>
    </li>
  )
}

export default function ExpenseHistory({
  expenses,
  monthCount,
  search,
  searchRef,
  category,
  notice,
  onSearch,
  onCategory,
  onClear,
  onEdit,
  onDelete,
  onExport,
}) {
  const hasFilters = Boolean(search.trim() || category)

  return (
    <section className="panel history" id="expense-history" aria-labelledby="history-heading">
      <div className="history-heading">
        <h2 id="history-heading">Expense history</h2>
        <button
          className="button button-secondary export-button"
          type="button"
          onClick={onExport}
          disabled={expenses.length === 0}
        >
          Export CSV
        </button>
      </div>

      <div className="history-filters">
        <div className="field">
          <label htmlFor="search">Search expenses</label>
          <div className="search-wrap">
            <input
              ref={searchRef}
              id="search"
              type="search"
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              placeholder="Search by title"
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="category-filter">Filter by category</label>
          <div className="select-wrap">
            <select
              id="category-filter"
              value={category}
              onChange={(event) => onCategory(event.target.value)}
            >
              <option value="">All categories</option>
              {CATEGORIES.map(({ id, label }) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div role="status" aria-atomic="true">
        {notice && <p className="notice">{notice}</p>}
        {hasFilters && (
          <p className="result-count">{expenses.length} of {monthCount} expenses</p>
        )}
      </div>

      {expenses.length > 0 ? (
        <>
          <div className="column-headings expense-columns" aria-hidden="true">
            <span>Expense</span>
            <span>Date</span>
            <span className="amount-heading">Amount</span>
            <span className="actions-heading">Actions</span>
          </div>
          <ul className="expense-list" role="list" aria-label="Expenses">
            {expenses.map((expense) => (
              <ExpenseRow
                key={expense.id}
                expense={expense}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </ul>
        </>
      ) : (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true"><span /></span>
          <h3>{monthCount ? 'No matching expenses' : 'No expenses this month'}</h3>
          <p>{monthCount ? 'Try another title or category.' : 'Add an expense to start this month’s history.'}</p>
          {hasFilters && (
            <button className="button button-secondary" type="button" onClick={onClear}>
              Clear filters
            </button>
          )}
        </div>
      )}
    </section>
  )
}
