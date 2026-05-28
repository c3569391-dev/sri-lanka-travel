'use client'

import dynamic from 'next/dynamic'

const LeafletMap = dynamic(() => import('@/components/LeafletMap'), { ssr: false })

export default function MapPage() {
  return (
    <main style={{ display: 'flex', flexDirection: 'column', flex: 1, background: 'var(--cream)' }}>
      {/* page header */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '28px 24px 20px', flexShrink: 0 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{
            fontFamily: 'var(--font-playfair)',
            fontSize: '2.2rem', fontWeight: 700,
            color: 'var(--text)', margin: '0 0 6px',
          }}>
            Map
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '15px', margin: 0 }}>
            All attractions, hotels, and restaurants plotted across Sri Lanka. Click any marker for details.
          </p>
        </div>
      </div>

      {/* map area — outer wrapper carries the decorative styles;
          inner height is explicit so Leaflet never collapses */}
      <div style={{ padding: '24px 24px 32px' }}>
        <div style={{
          borderRadius: '16px',
          overflow: 'hidden',
          border: '1px solid var(--border)',
          boxShadow: '0 4px 24px rgba(44,44,42,0.10)',
        }}>
          <LeafletMap />
        </div>
      </div>
    </main>
  )
}
