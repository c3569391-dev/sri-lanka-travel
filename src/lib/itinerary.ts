import type { GanttTask } from '@/components/GanttChart'
import type { SavedKind } from '@/lib/saved'

export type ItineraryItem = {
  id: string
  name: string
  city: string
  kind: SavedKind
  description?: string | null
  price_min?: number | null
  price_max?: number | null
}

const COLOR: Record<SavedKind, string> = {
  attraction: '#E67817',
  hotel:      '#2B8A3E',
  restaurant: '#8D1B3D',
}

// Fixed time slots per type within a day
const ATTRACTION_SLOTS = [
  ['09:00', '10:30'],
  ['11:00', '12:30'],
  ['14:00', '15:30'],
  ['16:00', '17:30'],
]
const RESTAURANT_SLOTS = [
  ['12:30', '13:30'],
  ['19:00', '20:00'],
]
const HOTEL_SLOTS = [
  ['17:30', '18:30'],
]

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

function dateStr(base: Date, offsetDays: number) {
  const d = new Date(base)
  d.setDate(d.getDate() + offsetDays)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function buildGanttTasks(
  items: ItineraryItem[],
  startDate: Date,
  numDays: number
): GanttTask[] {
  if (!items.length || numDays < 1) return []

  // Group by city, preserving insertion order
  const cityMap = new Map<string, ItineraryItem[]>()
  for (const item of items) {
    if (!cityMap.has(item.city)) cityMap.set(item.city, [])
    cityMap.get(item.city)!.push(item)
  }

  // Flatten city-ordered items so same-city items stay together
  const ordered = [...cityMap.values()].flat()

  // Split into numDays chunks
  const chunkSize = Math.ceil(ordered.length / numDays)
  const days: ItineraryItem[][] = []
  for (let i = 0; i < numDays; i++) {
    days.push(ordered.slice(i * chunkSize, (i + 1) * chunkSize))
  }

  const tasks: GanttTask[] = []

  days.forEach((dayItems, dayIdx) => {
    const date = dateStr(startDate, dayIdx)
    const slots: Record<SavedKind, string[][]> = {
      attraction: ATTRACTION_SLOTS,
      restaurant: RESTAURANT_SLOTS,
      hotel:      HOTEL_SLOTS,
    }
    const counters: Record<SavedKind, number> = {
      attraction: 0,
      restaurant: 0,
      hotel:      0,
    }

    for (const item of dayItems) {
      const kindSlots = slots[item.kind]
      const idx = counters[item.kind]
      // If we run out of predefined slots, stack from 09:00 in 1h increments
      const [startTime, endTime] = idx < kindSlots.length
        ? kindSlots[idx]
        : [`${pad2(9 + idx)}:00`, `${pad2(10 + idx)}:00`]

      counters[item.kind]++

      tasks.push({
        id:       `${item.kind}-${item.id}-day${dayIdx}`,
        name:     `[Day ${dayIdx + 1}] ${item.name}`,
        start:    `${date} ${startTime}`,
        end:      `${date} ${endTime}`,
        progress: 0,
        color:    COLOR[item.kind],
      })
    }
  })

  return tasks
}
