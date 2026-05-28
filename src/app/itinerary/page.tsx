'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { getSaved, type SavedKind } from '@/lib/saved'
import { buildGanttTasks, type ItineraryItem } from '@/lib/itinerary'
import type { GanttTask } from '@/components/GanttChart'

const GanttChart = dynamic(() => import('@/components/GanttChart'), { ssr: false })

const TABLE: Record<SavedKind, string> = {
  attraction: 'attractions',
  hotel:      'hotels',
  restaurant: 'restaurants',
}

// Day-label accent colours: gold → orange → green → repeat
const DAY_COLORS = ['#E8B423', '#E67817', '#2B8A3E']

function today()        { return new Date().toISOString().slice(0, 10) }
function daysAfter(n: number) {
  const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10)
}

const dateInputStyle: React.CSSProperties = {
  border: '1.5px solid var(--orange)',
  borderRadius: '8px',
  padding: '7px 12px',
  fontSize: '14px',
  color: 'var(--text)',
  background: '#fff',
  outline: 'none',
  fontFamily: 'inherit',
  cursor: 'pointer',
}

export default function ItineraryPage() {
  const [startDate, setStartDate] = useState(today())
  const [endDate, setEndDate]     = useState(daysAfter(4))
  const [tasks, setTasks]         = useState<GanttTask[]>([])
  const [numDays, setNumDays]     = useState(0)
  const [status, setStatus]       = useState<'idle' | 'loading' | 'empty' | 'done'>('idle')

  async function generate() {
    const saved = getSaved()
    if (!saved.length) { setStatus('empty'); return }

    setStatus('loading')

    const byKind: Record<SavedKind, string[]> = { attraction: [], hotel: [], restaurant: [] }
    for (const s of saved) byKind[s.kind].push(s.id)

    const results: ItineraryItem[] = []
    await Promise.all(
      (Object.entries(byKind) as [SavedKind, string[]][])
        .filter(([, ids]) => ids.length)
        .map(async ([kind, ids]) => {
          const { data } = await supabase
            .from(TABLE[kind])
            .select('id, name, city, description, price_min, price_max')
            .in('id', ids)
          if (data) results.push(...data.map((d) => ({ ...d, kind })))
        })
    )

    const order = saved.map((s) => s.id)
    results.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))

    const start = new Date(startDate)
    const end   = new Date(endDate)
    const days  = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1)

    setNumDays(days)
    setTasks(buildGanttTasks(results, start, days))
    setStatus('done')
  }

  return (
    <main style={{ background: 'var(--cream)', minHeight: '100vh' }}>
      {/* ── page header ── */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '36px 24px 28px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{
            fontFamily: 'var(--font-playfair)',
            fontSize: '2.2rem', fontWeight: 700,
            color: 'var(--text)', margin: '0 0 6px',
          }}>
            My Itinerary
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '15px', margin: '0 0 24px' }}>
            Pick your travel dates and generate a day-by-day plan from your saved places.
          </p>

          {/* controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 500, whiteSpace: 'nowrap' }}>
                Start
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={dateInputStyle}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 500, whiteSpace: 'nowrap' }}>
                End
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                style={dateInputStyle}
              />
            </div>

            <button
              onClick={generate}
              className="btn-primary"
              style={{ marginLeft: '4px' }}
            >
              ✦ Generate Itinerary
            </button>
          </div>
        </div>
      </div>

      {/* ── body ── */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px 64px' }}>

        {/* legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', marginBottom: '24px' }}>
          {[
            { color: '#E67817', label: 'Attractions' },
            { color: '#2B8A3E', label: 'Hotels' },
            { color: '#8D1B3D', label: 'Restaurants' },
          ].map(({ color, label }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{
                display: 'inline-block', width: '10px', height: '10px',
                borderRadius: '50%', background: color, flexShrink: 0,
              }} />
              <span style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 500 }}>{label}</span>
            </div>
          ))}
        </div>

        {/* day badges — shown after generating */}
        {status === 'done' && numDays > 0 && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
            {Array.from({ length: numDays }).map((_, i) => (
              <span key={i} style={{
                padding: '4px 14px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.05em',
                background: DAY_COLORS[i % DAY_COLORS.length] + '22',
                color: DAY_COLORS[i % DAY_COLORS.length],
                border: `1.5px solid ${DAY_COLORS[i % DAY_COLORS.length]}55`,
              }}>
                Day {i + 1}
              </span>
            ))}
          </div>
        )}

        {/* states */}
        {status === 'idle' && (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: 'var(--muted)' }}>
            <p style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🗺️</p>
            <p style={{ fontSize: '15px', lineHeight: 1.7 }}>
              Select your dates above and click <strong>Generate Itinerary</strong> to build your trip.
            </p>
          </div>
        )}

        {status === 'loading' && (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: 'var(--muted)' }}>
            <p style={{ fontSize: '15px' }}>Building your itinerary…</p>
          </div>
        )}

        {status === 'empty' && (
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <p style={{ fontSize: '2.5rem', marginBottom: '16px' }}>🌴</p>
            <h2 style={{
              fontFamily: 'var(--font-playfair)',
              fontSize: '1.4rem', fontWeight: 700,
              color: 'var(--text)', marginBottom: '10px',
            }}>
              No saved places yet
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '15px', maxWidth: '380px', margin: '0 auto 24px', lineHeight: 1.7 }}>
              Save some attractions, hotels, or restaurants first — then come back to generate your itinerary.
            </p>
            <Link href="/saved" style={{
              padding: '10px 24px',
              background: 'var(--orange)', color: '#fff',
              borderRadius: '8px', fontWeight: 600, fontSize: '14px',
              textDecoration: 'none',
            }}>
              Go to Saved →
            </Link>
          </div>
        )}

        {status === 'done' && tasks.length > 0 && (
          <div style={{
            background: '#fff',
            border: '1px solid var(--border)',
            borderRadius: '14px',
            overflow: 'hidden',
            boxShadow: '0 2px 12px rgba(44,44,42,0.07)',
          }}>
            <GanttChart tasks={tasks} />
          </div>
        )}
      </div>
    </main>
  )
}
