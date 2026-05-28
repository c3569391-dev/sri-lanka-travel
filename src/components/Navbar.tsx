'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/',            label: 'Home' },
  { href: '/attractions', label: 'Attractions' },
  { href: '/hotels',      label: 'Hotels' },
  { href: '/food',        label: 'Food' },
  { href: '/map',         label: 'Map' },
  { href: '/saved',       label: 'Saved' },
  { href: '/itinerary',   label: 'Itinerary' },
]

export default function Navbar() {
  const pathname = usePathname()

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: '#E67817',
      boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
    }}>
      <nav style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        gap: '40px',
        height: '60px',
      }}>
        <Link href="/" style={{
          fontFamily: 'var(--font-playfair)',
          fontSize: '18px',
          fontWeight: 700,
          color: '#fff',
          textDecoration: 'none',
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}>
          Sri Lanka Travel
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
          {links.map(({ href, label }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                style={{
                  padding: '6px 14px',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: active ? 700 : 400,
                  color: '#fff',
                  textDecoration: 'none',
                  background: active ? '#2B8A3E' : 'transparent',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => {
                  if (!active)
                    (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.18)'
                }}
                onMouseLeave={e => {
                  if (!active)
                    (e.currentTarget as HTMLElement).style.background = 'transparent'
                }}
              >
                {label}
              </Link>
            )
          })}
        </div>
      </nav>
    </header>
  )
}
