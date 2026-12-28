import { useState } from 'react'

// Пончик по категориям: сегменты на stroke-dasharray, легенда справа
export default function DonutChart({ data, formatValue, centerLabel }) {
  const [active, setActive] = useState(null)

  const total = data.reduce((sum, item) => sum + Number(item.value), 0)
  const size = 200
  const stroke = 26
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius

  let passed = 0
  const segments = data.map((item) => {
    const share = total > 0 ? Number(item.value) / total : 0
    const length = share * circumference
    const visible = Math.max(length - (data.length > 1 ? 3 : 0), 0)
    const segment = {
      ...item,
      share,
      dash: `${visible} ${circumference - visible}`,
      offset: -passed
    }
    passed += length
    return segment
  })

  const activeItem = active !== null ? data[active] : null
  const centerValue = activeItem
    ? formatValue(activeItem.value)
    : formatValue(total)
  const centerCaption = activeItem ? activeItem.label : centerLabel

  if (data.length === 0 || total <= 0) {
    return null
  }

  return (
    <div className="donut-layout">
      <svg className="donut-svg" viewBox={`0 0 ${size} ${size}`} role="img" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--green-light)"
          strokeWidth={stroke}
        />
        {segments.map((segment, index) => (
          <circle
            key={segment.key}
            className="donut-segment"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={segment.color}
            strokeWidth={active === index ? stroke + 6 : stroke}
            strokeDasharray={segment.dash}
            strokeDashoffset={segment.offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            opacity={active === null || active === index ? 1 : 0.35}
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
          />
        ))}
        <text
          className="donut-center-value"
          x={size / 2}
          y={size / 2 - 2}
          textAnchor="middle"
          dominantBaseline="middle"
        >
          {centerValue}
        </text>
        <text
          className="donut-center-label"
          x={size / 2}
          y={size / 2 + 20}
          textAnchor="middle"
          dominantBaseline="middle"
        >
          {centerCaption.length > 22 ? `${centerCaption.slice(0, 21)}…` : centerCaption}
        </text>
      </svg>

      <div className="donut-legend">
        {segments.map((segment, index) => (
          <div
            key={segment.key}
            className={`donut-legend-item ${active === index ? 'is-active' : ''}`}
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
          >
            <i className="dot" style={{ background: segment.color }} />
            <span className="donut-legend-name">{segment.label}</span>
            <span className="donut-legend-value">{formatValue(segment.value)}</span>
            <span className="donut-legend-share">{Math.round(segment.share * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
