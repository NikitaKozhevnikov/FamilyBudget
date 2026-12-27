import { useState } from 'react'

const WIDTH = 640
const HEIGHT = 230
const PAD_LEFT = 56
const PAD_RIGHT = 14
const PAD_TOP = 18
const PAD_BOTTOM = 34

// Линия динамики (значение по месяцам, может быть отрицательным)
export default function LineChart({ points, formatValue, readoutLabel }) {
  const [active, setActive] = useState(null)

  if (points.length === 0) {
    return null
  }

  const values = points.map((point) => Number(point.value))
  let max = Math.max(...values, 0)
  let min = Math.min(...values, 0)
  if (max === min) {
    max = max + 1
    min = min - 1
  }
  const range = max - min
  const plotWidth = WIDTH - PAD_LEFT - PAD_RIGHT
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM
  const stepX = points.length > 1 ? plotWidth / (points.length - 1) : 0

  const xOf = (index) => PAD_LEFT + index * stepX
  const yOf = (value) => PAD_TOP + plotHeight - ((value - min) / range) * plotHeight

  const linePoints = points.map((point, index) => `${xOf(index)},${yOf(point.value)}`).join(' ')
  const areaPath = [
    `M ${xOf(0)} ${yOf(points[0].value)}`,
    ...points.slice(1).map((point, index) => `L ${xOf(index + 1)} ${yOf(point.value)}`),
    `L ${xOf(points.length - 1)} ${yOf(min)}`,
    `L ${xOf(0)} ${yOf(min)}`,
    'Z'
  ].join(' ')

  const ticks = [max, (max + min) / 2, min].map((value) => ({
    value,
    y: yOf(value)
  }))

  const shown = active !== null && points[active] ? points[active] : points[points.length - 1]

  return (
    <div className="chart-box">
      <div className="chart-readout" aria-live="polite">
        <b>{shown.label}:</b>
        <span>
          {readoutLabel}: <b>{formatValue(shown.value)}</b>
        </span>
      </div>

      <svg
        className="chart-svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        onMouseLeave={() => setActive(null)}
        role="group"
        aria-label={readoutLabel}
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
              {formatValue(tick.value)}
            </text>
          </g>
        ))}

        {min < 0 && max > 0 && (
          <line
            className="line-zero"
            x1={PAD_LEFT}
            x2={WIDTH - PAD_RIGHT}
            y1={yOf(0)}
            y2={yOf(0)}
          />
        )}

        <path className="line-area" d={areaPath} />
        <polyline className="line-path" points={linePoints} />

        {points.map((point, index) => (
          <g
            key={point.key}
            className="line-point"
            tabIndex={0}
            role="button"
            aria-label={`${point.label}: ${formatValue(point.value)}`}
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
            onBlur={() => setActive(null)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                setActive(index)
              }
            }}
          >
            <rect
              className="bar-hit"
              x={xOf(index) - stepX / 2}
              y={PAD_TOP}
              width={stepX}
              height={plotHeight}
            />
            <circle
              className={`line-dot ${active === index ? 'is-active' : ''}`}
              cx={xOf(index)}
              cy={yOf(point.value)}
              r={active === index ? 6 : 4.5}
            />
            <text
              className={`bar-month-label ${active === index ? 'is-active' : ''}`}
              x={xOf(index)}
              y={PAD_TOP + plotHeight + 22}
              textAnchor="middle"
            >
              {point.label}
            </text>
          </g>
        ))}
      </svg>

      <ul className="chart-data">
        {points.map((point) => (
          <li key={point.key}>
            {point.label}: <b>{formatValue(point.value)}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}
