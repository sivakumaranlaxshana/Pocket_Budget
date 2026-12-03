import { CATEGORIES, CURRENCY } from './expenses.js'

function FieldError({ id, message }) {
  return message ? (
    <p className="field-error" id={id}>{message}</p>
  ) : null
}

export default function ExpenseForm({
  draft,
  errors,
  editing,
  notice,
  titleRef,
  onChange,
  onSubmit,
  onCancel,
}) {
  return (
    <section className="panel expense-form" aria-labelledby="form-heading">
      <h2 id="form-heading">{editing ? 'Edit expense' : 'Add expense'}</h2>
      <form onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor="expense-title">Title</label>
          <input
            ref={titleRef}
            id="expense-title"
            name="title"
            type="text"
            placeholder="e.g. Lunch"
            value={draft.title}
            onChange={onChange}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'title-error' : undefined}
            required
          />
          <FieldError id="title-error" message={errors.title} />
        </div>

        <div className="form-pair">
          <div className="field">
            <label htmlFor="expense-amount">Amount ({CURRENCY})</label>
            <input
              id="expense-amount"
              name="amount"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={draft.amount}
              onChange={onChange}
              aria-invalid={errors.amount ? true : undefined}
              aria-describedby={errors.amount ? 'amount-error' : undefined}
              required
            />
            <FieldError id="amount-error" message={errors.amount} />
          </div>

          <div className="field">
            <label htmlFor="expense-date">Date</label>
            <input
              id="expense-date"
              name="date"
              type="date"
              min="0001-01-01"
              max="9999-12-31"
              placeholder="YYYY-MM-DD"
              value={draft.date}
              onChange={onChange}
              aria-invalid={errors.date ? true : undefined}
              aria-describedby={errors.date ? 'date-error' : undefined}
              required
            />
            <FieldError id="date-error" message={errors.date} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="expense-category">Category</label>
          <div className="select-wrap">
            <select
              id="expense-category"
              name="category"
              value={draft.category}
              onChange={onChange}
              aria-invalid={errors.category ? true : undefined}
              aria-describedby={errors.category ? 'category-error' : undefined}
              required
            >
              <option value="" disabled>Choose a category</option>
              {CATEGORIES.map(({ id, label }) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </div>
          <FieldError id="category-error" message={errors.category} />
        </div>

        <div className="form-actions">
          <button className="button button-primary" type="submit">
            {editing ? 'Save changes' : (
              <><span className="icon-plus" aria-hidden="true" />Add expense</>
            )}
          </button>
          {editing && (
            <button className="button button-secondary" type="button" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
      <div role="status" aria-atomic="true">
        {notice && <p className="notice">{notice}</p>}
      </div>
    </section>
  )
}
