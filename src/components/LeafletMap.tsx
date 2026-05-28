'use client'

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { supabase } from '@/lib/supabase'
import type { Attraction, Hotel, Restaurant } from '@/lib/types'

type MapItem = {
  id: string
  name: string
  city: string
  description: string | null
  price_min: number | null
  price_max: number | null
  lat: number
  lng: number
  kind: 'attraction' | 'hotel' | 'restaurant'
}

const COLOR = {
  attraction: '#E67817',
  hotel:      '#2B8A3E',
  restaurant: '#8D1B3D',
}

const KIND_LABEL = {
  attraction: 'Attraction',
  hotel:      'Hotel',
  restaurant: 'Restaurant',
}

function makeIcon(kind: MapItem['kind']) {
  const color = COLOR[kind]
  return L.divIcon({
    html: `<div style="
      width:16px;height:16px;border-radius:50%;
      background:${color};
      border:2.5px solid #fff;
      box-shadow:0 2px 6px rgba(0,0,0,0.35);
    "></div>`,
    className: '',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -12],
  })
}

function priceLabel(min: number | null, max: number | null) {
  if (min === 0 && max === 0) return 'Free'
  if (min == null || max == null) return ''
  return `$${min} – $${max}`
}

function withCoords<T extends { lat: number | null; lng: number | null }>(
  items: T[],
  kind: MapItem['kind'],
  extra: (item: T) => Pick<MapItem, 'id' | 'name' | 'city' | 'description' | 'price_min' | 'price_max'>
): MapItem[] {
  return items
    .filter((item): item is T & { lat: number; lng: number } => item.lat != null && item.lng != null)
    .map((item) => ({ ...extra(item), lat: item.lat, lng: item.lng, kind }))
}

function InvalidateSize() {
  const map = useMap()
  useEffect(() => { map.invalidateSize() }, [map])
  return null
}

const LEGEND = [
  { kind: 'attraction' as const, label: 'Attractions' },
  { kind: 'hotel'      as const, label: 'Hotels' },
  { kind: 'restaurant' as const, label: 'Restaurants' },
]

export default function LeafletMap() {
  const [items, setItems] = useState<MapItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchAll() {
      const [{ data: attractions, error: e1 }, { data: hotels, error: e2 }, { data: restaurants, error: e3 }] =
        await Promise.all([
          supabase.from('attractions').select('*'),
          supabase.from('hotels').select('*'),
          supabase.from('restaurants').select('*'),
        ])

      if (e1 || e2 || e3) { setError(JSON.stringify(e1 ?? e2 ?? e3, null, 2)); setLoading(false); return }

      setItems([
        ...withCoords(attractions as Attraction[], 'attraction', (a) => ({
          id: a.id, name: a.name, city: a.city, description: a.description,
          price_min: a.price_min, price_max: a.price_max,
        })),
        ...withCoords(hotels as Hotel[], 'hotel', (h) => ({
          id: h.id, name: h.name, city: h.city, description: h.description,
          price_min: h.price_min, price_max: h.price_max,
        })),
        ...withCoords(restaurants as Restaurant[], 'restaurant', (r) => ({
          id: r.id, name: r.name, city: r.city, description: r.description,
          price_min: r.price_min, price_max: r.price_max,
        })),
      ])
      setLoading(false)
    }
    fetchAll()
  }, [])

  if (loading) return (
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9f6f2' }}>
      <p style={{ color: '#5F5E5A', fontSize: '15px' }}>Loading map…</p>
    </div>
  )

  if (error) return (
    <div style={{ padding: '32px', color: '#c0392b' }}>
      <pre style={{ fontSize: '12px' }}>{error}</pre>
    </div>
  )

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {/* ── legend overlay ── */}
      <div style={{
        position: 'absolute', top: '14px', right: '14px', zIndex: 1000,
        background: 'rgba(255,255,255,0.95)',
        border: '1px solid #E8E0D6',
        borderRadius: '10px',
        padding: '12px 16px',
        boxShadow: '0 4px 16px rgba(44,44,42,0.12)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        minWidth: '160px',
      }}>
        <p style={{ fontSize: '11px', fontWeight: 700, color: '#5F5E5A', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>
          Legend
        </p>
        {LEGEND.map(({ kind, label }) => {
          const count = items.filter(i => i.kind === kind).length
          return (
            <div key={kind} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                display: 'inline-block', width: '11px', height: '11px',
                borderRadius: '50%', background: COLOR[kind], flexShrink: 0,
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
              }} />
              <span style={{ fontSize: '13px', color: '#2C2C2A', fontWeight: 500, flex: 1 }}>{label}</span>
              <span style={{ fontSize: '12px', color: '#5F5E5A', fontWeight: 600 }}>{count}</span>
            </div>
          )
        })}
        {items.length === 0 && (
          <p style={{ fontSize: '12px', color: '#5F5E5A', margin: '4px 0 0', fontStyle: 'italic' }}>
            No coordinates yet
          </p>
        )}
      </div>

      {/* ── map ── */}
      <MapContainer
        center={[7.8731, 80.7718]}
        zoom={7}
        style={{ height: 'calc(100vh - 240px)', minHeight: '480px', width: '100%' }}
      >
        <InvalidateSize />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {items.map((item) => (
          <Marker key={`${item.kind}-${item.id}`} position={[item.lat, item.lng]} icon={makeIcon(item.kind)}>
            <Popup>
              <div style={{ fontFamily: 'sans-serif', minWidth: '160px' }}>
                <span style={{
                  display: 'inline-block',
                  fontSize: '10px', fontWeight: 700,
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                  color: COLOR[item.kind],
                  marginBottom: '5px',
                }}>
                  {KIND_LABEL[item.kind]}
                </span>
                <p style={{ margin: '0 0 3px', fontWeight: 700, fontSize: '14px', color: '#2C2C2A', lineHeight: 1.3 }}>
                  {item.name}
                </p>
                <p style={{ margin: '0 0 6px', fontSize: '12px', color: '#5F5E5A' }}>
                  {item.city}
                </p>
                {item.description && (
                  <p style={{ margin: '0 0 6px', fontSize: '12px', color: '#5F5E5A', lineHeight: 1.5 }}>
                    {item.description.slice(0, 100)}{item.description.length > 100 ? '…' : ''}
                  </p>
                )}
                {priceLabel(item.price_min, item.price_max) && (
                  <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#E67817' }}>
                    {priceLabel(item.price_min, item.price_max)}
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
