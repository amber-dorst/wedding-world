import type { DayPlan } from '../domain/dayplan'
import { formatClock } from '../domain/sun'

export function DayPlanList({ plan }: { plan: DayPlan }) {
  return (
    <ol className="dayplan">
      {plan.items.map((item) => (
        <li key={`${item.at}-${item.label}`} className={item.light ? 'dayplan-light' : undefined}>
          <span className="dayplan-time">{formatClock(item.at)}</span>
          <span>{item.label}</span>
        </li>
      ))}
    </ol>
  )
}
