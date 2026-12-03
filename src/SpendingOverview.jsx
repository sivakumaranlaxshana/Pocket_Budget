import { CATEGORIES, CURRENCY, formatAmount } from './expenses.js'

export function MonthlyTotal({ summary, monthLabel, count }) {
  return (
    <section className="panel monthly-total" aria-labelledby="total-heading">
      <div className="total-content">
        <h2 id="total-heading">Total spending</h2>
        <p className="total-value">
          <span className="total-currency">{CURRENCY}</span>{' '}
          <strong>{formatAmount(summary.total)}</strong>
        </p>
        <p className="total-caption">{monthLabel} <span aria-hidden="true">·</span>{' '}
          {count} {count === 1 ? 'expense' : 'expenses'}
        </p>
      </div>
    </section>
  )
}

export function CategoryBreakdown({ summary }) {
  return (
    <section className="panel categories" aria-labelledby="categories-heading">
      <h2 id="categories-heading">Spending by category</h2>
      <ul className="category-list" role="list">
        {CATEGORIES.map(({ id, label }) => {
          const cents = summary.categories[id]
          const share = summary.total === 0n ? 0 : Number(cents) / Number(summary.total) * 100

          return (
            <li className="category" key={id} data-category={id}>
              <div className="category-label">
                <span className="category-name">
                  <span className="category-dot" aria-hidden="true" />
                  {label}
                </span>
                <span className="category-amount">{formatAmount(cents)} {CURRENCY}</span>
              </div>
              <div className="category-track" aria-hidden="true">
                <div className="category-fill" style={{ width: `${share}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
