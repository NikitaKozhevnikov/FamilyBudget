import { useState } from 'react'

const WIDTH = 640
const HEIGHT = 270
const PAD_LEFT = 56
const PAD_RIGHT = 10
const PAD_TOP = 16
const PAD_BOTTOM = 36

function compactLabel(value, locale) {
  return new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'ru-RU', {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value)
}

// Сгруппированные столбцы «доходы/расходы по месяцам»
export default function BarChart({ data, formatValue, legendIncome, legendExpense }) {
  const [active, setActive] = useState(null)

  const max = Math.max(
    1,
    ...data.map((item) => Math.max(Number(item.income), Number(item.expense)))
  )
  const plotWidth = WIDTH - PAD_LEFT - PAD_RIGHT
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM
  const groupWidth = data.length > 0 ? plotWidth / data.length : plotWidth
  const barWidth = Math.min(20, groupWidth * 0.28)
  const locale = typeof document !== 'undefined' ? document.documentElement.lang : 'ru'

  const ticks = [0, 0.5, 1].map((part) => {
    const value = max * part
    return {
      value,
      y: PAD_TOP + plotHeight - (value / max) * plotHeight,
      label: compactLabel(Math.round(value), locale)
    }
  })

  const totals = data.reduce(
    (sum, item) => ({
      income: sum.income + Number(item.income),
      expense: sum.expense + Number(item.expense)
    }),
    { income: 0, expense: 0 }
  )

  const shown = active !== null ? data[active] : null

  return (
    <div className="chart-box">
      <div className="chart-legend">
        <span>
          <i style={{ background: 'var(--green)' }} />
          {legendIncome}
        </span>
        <span>
          <i style={{ background: 'var(--orange)' }} />
          {legendExpense}
        </span>
      </div>

      <div className="chart-readout">
        {shown ? (
          <>
            <b>{shown.label}</b>
            <span>
              <i className="readout-dot" style={{ background: 'var(--green)' }} />
              {legendIncome}: <b>{formatValue(shown.income)}</b>
            </span>
            <span>
              <i className="readout-dot" style={{ background: 'var(--orange)' }} />
              {legendExpense}: <b>{formatValue(shown.expense)}</b>
            </span>
          </>
        ) : (
          <>
            <span>
              {legendIncome}: <b>{formatValue(totals.income)}</b>
            </span>
            <span>
              {legendExpense}: <b>{formatValue(totals.expense)}</b>
            </span>
          </>
        )}
      </div>

      <svg
        className="chart-svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        onMouseLeave={() => setActive(null)}
        aria-hidden="true"
      >
        {ticks.map((tick) => (
          <g key={tick.value}>
            <line
              className="bar-grid-line"
              x1={PAD_LEFT}
              x2={WIDTH - PAD_RIGHT}
              y1={tick.y}
              y2={tick.y}
            />
            <text className="bar-axis-label" x={PAD_LEFT - 10} y={tick.y + 4} textAnchor="end">
              {tick.label}
            </text>
          </g>
        ))}

        {data.map((item, index) => {
          const groupX = PAD_LEFT + index * groupWidth
          const income = Number(item.income)
          const expense = Number(item.expense)
          const incomeHeight = (income / max) * plotHeight
          const expenseHeight = (expense / max) * plotHeight
          const baseY = PAD_TOP + plotHeight
          const centerX = groupX + groupWidth / 2

          return (
            <g
              key={item.key}
              className="bar-group"
              onMouseEnter={() => setActive(index)}
            >
              <rect className="bar-hit" x={groupX} y={PAD_TOP} width={groupWidth} height={plotHeight} />
              <rect
                className="bar-income"
                x={centerX - barWidth - 3}
                y={baseY - incomeHeight}
                width={barWidth}
                height={incomeHeight}
                rx={5}
              />
              <rect
                className="bar-expense"
                x={centerX + 3}
                y={baseY - expenseHeight}
                width={barWidth}
                height={expenseHeight}
                rx={5}
              />
              <text
                className={`bar-month-label ${active === index ? 'is-active' : ''}`}
                x={centerX}
                y={baseY + 22}
                textAnchor="middle"
              >
                {item.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
