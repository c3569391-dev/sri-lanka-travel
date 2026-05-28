'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { getSaved, toggleSaved, type SavedKind } from '@/lib/saved'
import type { Attraction, Hotel, Restaurant } from '@/lib/types'

type AnyItem = (Attraction | Hotel | Restaurant) & { kind: SavedKind }

const KIND_LABEL: Record<SavedKind, string> = {
  attraction: 'Attraction',
  hotel:      'Hotel',
  restaurant: 'Restaurant',
}

const KIND_COLOR: Record<SavedKind, string> = {
  attraction: '#E67817',
  hotel:      '#2B8A3E',
  restaurant: '#8D1B3D',
}

function priceLabel(min: number | null, max: number | null) {
  if (min === 0 && max === 0) return 'Free'
  if (min == null || max == null) return ''
  return `$${min} – $${max}`
}

export default function SavedPage() {
  const [items, setItems] = useState<AnyItem[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    const saved = getSaved()
    if (!saved.length) { setItems([]); setLoading(false); return }

    const byKind: Record<SavedKind, string[]> = { attraction: [], hotel: [], restaurant: [] }
    for (const s of saved) byKind[s.kind].push(s.id)

    const tableFor: Record<SavedKind, string> = {
      attraction: 'attractions', hotel: 'hotels', restaurant: 'restaurants',
    }

    const results: AnyItem[] = []
    await Promise.all(
      (Object.entries(byKind) as [SavedKind, string[]][])
        .filter(([, ids]) => ids.length > 0)
        .map(async ([kind, ids]) => {
          const { data } = await supabase.from(tableFor[kind]).select('*').in('id', ids)
          if (data) results.push(...data.map((d) => ({ ...d, kind })))
        })
    )

    const order = saved.map((s) => s.id)
    results.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
    setItems(results)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  function handleUnsave(id: string, kind: SavedKind) {
    toggleSaved(id, kind)
    setItems((prev) => prev.filter((i) => !(i.id === id && i.kind === kind)))
  }

  if (loading) {
    return (
      <main style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--muted)', fontSize: '15px' }}>Loading…</p>
      </main>
    )
  }

  return (
    <main style={{ background: 'var(--cream)', minHeight: '100vh' }}>
      {/* page header */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '36px 24px 28px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{
              fontFamily: 'var(--font-playfair)',
              fontSize: '2.2rem', fontWeight: 700,
              color: 'var(--text)', margin: '0 0 6px',
            }}>
              Saved Places
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '15px', margin: 0 }}>
              {items.length > 0
                ? `${items.length} place${items.length > 1 ? 's' : ''} saved — ready to plan your trip.`
                : 'Your saved attractions, hotels, and restaurants.'}
            </p>
          </div>

          {items.length > 0 && (
            <Link href="/itinerary" style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '10px 22px',
              background: 'var(--orange)', color: '#fff',
              borderRadius: '8px', fontWeight: 600, fontSize: '14px',
              textDecoration: 'none', letterSpacing: '0.01em',
              transition: 'background 0.18s',
            }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--orange-dk)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'var(--orange)'}
            >
              Create Itinerary →
            </Link>
          )}
        </div>
      </div>

      {/* content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px 64px' }}>
        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '100px 24px' }}>
            <p style={{ fontSize: '3rem', marginBottom: '16px' }}>🌴</p>
            <h2 style={{
              fontFamily: 'var(--font-playfair)',
              fontSize: '1.5rem', fontWeight: 700,
              color: 'var(--text)', marginBottom: '10px',
            }}>
              Nothing saved yet
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '15px', maxWidth: '400px', margin: '0 auto 28px', lineHeight: 1.7 }}>
              Browse attractions, hotels, and restaurants — hit ☆ Save on anything
              that catches your eye, then come back here to plan your trip.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              {[['Attractions', '/attractions'], ['Hotels', '/hotels'], ['Food', '/food']].map(([label, href]) => (
                <Link key={href} href={href} style={{
                  padding: '9px 20px',
                  border: '1.5px solid var(--orange)',
                  color: 'var(--orange)', borderRadius: '8px',
                  fontWeight: 600, fontSize: '14px', textDecoration: 'none',
                  transition: 'all 0.18s',
                }}>
                  {label}
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
            {items.map((item) => (
              <div key={`${item.kind}-${item.id}`} className="card">
                {'image_url' in item && item.image_url && (
                  <div style={{ height: '200px', overflow: 'hidden' }}>
                    <img
                      src={(item as Attraction).image_url!}
                      alt={item.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                      onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
                      onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                    />
                  </div>
                )}
                <div style={{ padding: '18px' }}>
                  {/* kind badge */}
                  <span style={{
                    display: 'inline-block', fontSize: '11px', fontWeight: 700,
                    letterSpacing: '0.08em', textTransform: 'uppercase',
                    color: KIND_COLOR[item.kind],
                    background: KIND_COLOR[item.kind] + '18',
                    border: `1px solid ${KIND_COLOR[item.kind]}40`,
                    borderRadius: '20px', padding: '2px 10px',
                  }}>
                    {KIND_LABEL[item.kind]}
                  </span>

                  <h2 style={{
                    fontFamily: 'var(--font-playfair)',
                    fontSize: '17px', fontWeight: 700,
                    color: 'var(--text)', margin: '8px 0 4px',
                  }}>
                    {item.name}
                  </h2>

                  <p style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '6px' }}>
                    {item.city}
                  </p>

                  {item.description && (
                    <p style={{
                      fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 10px',
                      display: '-webkit-box', WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical', overflow: 'hidden',
                    }}>
                      {item.description}
                    </p>
                  )}

                  <p className="price">{priceLabel(item.price_min, item.price_max)}</p>

                  <button
                    onClick={() => handleUnsave(item.id, item.kind)}
                    style={{
                      marginTop: '12px',
                      display: 'inline-flex', alignItems: 'center', gap: '5px',
                      padding: '6px 14px', borderRadius: '6px',
                      fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                      border: '1.5px solid #2B8A3E',
                      background: '#2B8A3E', color: '#fff',
                      transition: 'all 0.18s ease',
                    }}
                    onMouseEnter={e => {
                      const el = e.currentTarget as HTMLElement
                      el.style.background = 'transparent'
                      el.style.color = '#2B8A3E'
                    }}
                    onMouseLeave={e => {
                      const el = e.currentTarget as HTMLElement
                      el.style.background = '#2B8A3E'
                      el.style.color = '#fff'
                    }}
                  >
                    ★ Saved — remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
