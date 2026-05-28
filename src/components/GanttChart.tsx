'use client'

import { useEffect, useRef } from 'react'
import Gantt from 'frappe-gantt'

export type GanttTask = {
  id: string
  name: string
  start: string // "YYYY-MM-DD HH:mm"
  end: string
  progress: number
  color?: string
}

export default function GanttChart({ tasks }: { tasks: GanttTask[] }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const ganttRef = useRef<Gantt | null>(null)

  useEffect(() => {
    if (!containerRef.current || !tasks.length) return
    console.log('[GanttChart] rendering tasks:', tasks)

    if (ganttRef.current) {
      ganttRef.current.refresh(tasks)
    } else {
      ganttRef.current = new Gantt(containerRef.current, tasks, {
        view_mode: 'Day',
        bar_height: 28,
        padding: 16,
        popup: false,
      } as never)
    }
  }, [tasks])

  return (
    <div style={{ overflowX: 'auto', background: 'white', borderRadius: '8px' }}>
      <div ref={containerRef} />
    </div>
  )
}
