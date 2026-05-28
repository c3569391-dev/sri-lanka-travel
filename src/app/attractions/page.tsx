'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Attraction } from '@/lib/types'
import SaveButton from '@/components/SaveButton'

const CITIES = ['Colombo', 'Kandy', 'Galle', 'Ella', 'Nuwara Eliya']

function priceLabel(min: number | null, max: number | null) {
  if (min === 0 && max === 0) return 'Free'
  if (min == null || max == null) return ''
  return `$${min} – $${max}`
}

export default function AttractionsPage() {
  const [attractions, setAttractions] = useState<Attraction[]>([])
  const [city, setCity] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('attractions').select('*').order('name').then(({ data, error }) => {
      if (error) setError(JSON.stringify(error, null, 2))
      else setAttractions(data ?? [])
      setLoading(false)
    })
  }, [])

  const filtered = city ? attractions.filter((a) => a.city === city) : attractions

  if (loading) return <LoadingState />
  if (error)   return <ErrorState error={error} />

  return (
    <main style={{ background: 'var(--cream)', minHeight: '100vh' }}>
      {/* page header */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '36px 24px 28px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{
            fontFamily: 'var(--font-playfair)',
            fontSize: '2.2rem', fontWeight: 700,
            color: 'var(--text)', margin: '0 0 6px',
          }}>
            Attractions
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '15px', margin: '0 0 20px' }}>
            Iconic landmarks, ancient temples, and breathtaking scenery across Sri Lanka.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <label style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 500 }}>Filter by city:</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="city-select"
            >
              <option value="">All cities</option>
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {city && (
              <button
                onClick={() => setCity('')}
                style={{ fontSize: '12px', color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* grid */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px 64px' }}>
        {filtered.length === 0
          ? <EmptyState city={city} type="attractions" />
          : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
              {filtered.map((item) => (
                <div key={item.id} className="card">
                  {item.image_url && (
                    <div style={{ height: '200px', overflow: 'hidden' }}>
                      <img src={item.image_url} alt={item.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                        onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
                        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                      />
                    </div>
                  )}
                  <div style={{ padding: '18px' }}>
                    <CityBadge city={item.city} />
                    <h2 style={{
                      fontFamily: 'var(--font-playfair)',
                      fontSize: '17px', fontWeight: 700,
                      color: 'var(--text)', margin: '8px 0 6px',
                    }}>
                      {item.name}
                    </h2>
                    {item.description && (
                      <p style={{
                        fontSize: '13px', color: 'var(--muted)',
                        lineHeight: 1.6, margin: '0 0 10px',
                        display: '-webkit-box', WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical', overflow: 'hidden',
                      }}>
                        {item.description}
                      </p>
                    )}
                    <p className="price">{priceLabel(item.price_min, item.price_max)}</p>
                    <SaveButton id={item.id} kind="attraction" />
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </main>
  )
}

function CityBadge({ city }: { city: string }) {
  return (
    <span style={{
      display: 'inline-block', fontSize: '11px', fontWeight: 600,
      letterSpacing: '0.06em', textTransform: 'uppercase',
      color: 'var(--muted)', background: 'var(--cream)',
      border: '1px solid var(--border)', borderRadius: '20px',
      padding: '2px 10px',
    }}>
      {city}
    </span>
  )
}

function LoadingState() {
  return (
    <main style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--muted)', fontSize: '15px' }}>Loading…</p>
    </main>
  )
}

function ErrorState({ error }: { error: string }) {
  return (
    <main style={{ padding: '48px 24px' }}>
      <p style={{ color: '#c0392b', fontWeight: 600, marginBottom: '12px' }}>Something went wrong.</p>
      <pre style={{ background: '#fff5f5', border: '1px solid #fcc', borderRadius: '8px', padding: '16px', fontSize: '12px' }}>{error}</pre>
    </main>
  )
}

function EmptyState({ city, type }: { city: string; type: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '80px 24px', color: 'var(--muted)' }}>
      <p style={{ fontSize: '2rem', marginBottom: '12px' }}>🔍</p>
      <p style={{ fontSize: '16px' }}>No {type} found{city ? ` in ${city}` : ''}.</p>
    </div>
  )
}
