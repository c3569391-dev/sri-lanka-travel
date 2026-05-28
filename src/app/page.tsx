import Link from 'next/link'

const CARDS = [
  {
    title: 'Attractions',
    subtitle: 'Iconic landmarks & hidden gems',
    href: '/attractions',
    image: 'https://static.wixstatic.com/media/2810c7_9095436833da4643bab8b048eb5a8989~mv2.jpg/v1/fill/w_628,h_520,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/dylan-shaw-smUAKwMT8XA-unsplash%20(1).jpg',
  },
  {
    title: 'Hotels',
    subtitle: 'From boutique stays to luxury resorts',
    href: '/hotels',
    image: 'https://static.wixstatic.com/media/2810c7_9a0049e4cfa54087b8437a2192102c2d~mv2.webp/v1/fill/w_628,h_520,al_c,lg_1,q_80,enc_avif,quality_auto/3%E3%80%81Galway%20Heights%20Hotel(nuwara).webp',
  },
  {
    title: 'Food',
    subtitle: 'Local flavours worth the journey',
    href: '/food',
    image: 'https://static.wixstatic.com/media/2810c7_40212fa1ef674db4b2bc2b2e01c8f0c6~mv2.jpg/v1/fill/w_630,h_520,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/Ocean%20Bistro%20by%20Starbeans(galle)_edited.jpg',
  },
]

export default function Home() {
  return (
    <div>
      {/* ── Hero ───────────────────────────────────────────────── */}
      <section style={{ position: 'relative', height: '620px', overflow: 'hidden' }}>
        <img
          src="https://static.wixstatic.com/media/2810c7_ceebfb4f77204497a8e84e0037a907b3~mv2.jpg/v1/fill/w_3420,h_950,al_c,q_90,usm_0.66_1.00_0.01,enc_avif,quality_auto/2810c7_ceebfb4f77204497a8e84e0037a907b3~mv2.jpg"
          alt="Sri Lanka landscape"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {/* warm gradient overlay — dark at top and bottom, lighter in the middle */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, rgba(20,10,5,0.55) 0%, rgba(20,10,5,0.3) 45%, rgba(20,10,5,0.65) 100%)',
        }} />

        <div style={{
          position: 'relative', zIndex: 10,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', height: '100%',
          textAlign: 'center', color: '#fff', padding: '0 24px', gap: '18px',
        }}>
          <p style={{
            fontSize: '12px', letterSpacing: '0.2em', textTransform: 'uppercase',
            opacity: 0.8, fontWeight: 500,
          }}>
            Discover the Pearl of the Indian Ocean
          </p>

          <h1 style={{
            fontFamily: 'var(--font-playfair)',
            fontSize: 'clamp(2.8rem, 7vw, 5.5rem)',
            fontWeight: 700, lineHeight: 1.1,
            margin: 0,
            textShadow: '0 2px 24px rgba(0,0,0,0.4)',
          }}>
            Sri Lanka Travel Guide
          </h1>

          {/* thin gold rule */}
          <div style={{ width: '56px', height: '2px', background: 'var(--gold)', borderRadius: '2px' }} />

          <p style={{
            maxWidth: '560px', fontSize: 'clamp(0.95rem, 2vw, 1.1rem)',
            lineHeight: 1.7, opacity: 0.9, fontWeight: 400, margin: 0,
          }}>
            From Majestic Mountains to breathtaking Beaches — find where to stay,
            eat, and explore across Sri Lanka.
          </p>

          <Link href="/attractions" style={{
            marginTop: '8px',
            display: 'inline-block',
            padding: '12px 28px',
            background: 'var(--orange)',
            color: '#fff',
            borderRadius: '8px',
            fontWeight: 600,
            fontSize: '14px',
            textDecoration: 'none',
            letterSpacing: '0.02em',
            transition: 'background 0.18s',
          }}>
            Start Exploring →
          </Link>
        </div>
      </section>

      {/* ── Intro ──────────────────────────────────────────────── */}
      <section style={{
        padding: '72px 24px',
        textAlign: 'center',
        background: '#fff',
      }}>
        {/* decorative rule */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', justifyContent: 'center', marginBottom: '28px' }}>
          <div style={{ width: '40px', height: '1px', background: 'var(--border)' }} />
          <span style={{ color: 'var(--orange)', fontSize: '20px' }}>✦</span>
          <div style={{ width: '40px', height: '1px', background: 'var(--border)' }} />
        </div>

        <p style={{
          maxWidth: '680px', margin: '0 auto',
          fontSize: '16px', lineHeight: 1.85,
          color: 'var(--muted)', fontWeight: 400,
        }}>
          Welcome to our Sri Lanka Travel Guide! Explore top attractions,
          restaurants, and hotels by city. Save your favourites, set your travel
          dates, and instantly generate your personal visual itinerary.
          Whether you&apos;re planning a full trip or simply gathering inspiration,
          we make your journey effortless.
        </p>
      </section>

      {/* ── Cards ──────────────────────────────────────────────── */}
      <section style={{
        padding: '0 24px 80px',
        maxWidth: '1200px',
        margin: '0 auto',
      }}>
        <h2 style={{
          fontFamily: 'var(--font-playfair)',
          fontSize: '2rem', fontWeight: 700,
          color: 'var(--text)', marginBottom: '32px',
          textAlign: 'center',
        }}>
          Where would you like to go?
        </h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px',
        }}>
          {CARDS.map(({ title, subtitle, href, image }) => (
            <Link
              key={href}
              href={href}
              style={{ textDecoration: 'none', display: 'block' }}
            >
              <div className="card" style={{
                position: 'relative', height: '360px',
                borderRadius: '16px', overflow: 'hidden',
              }}>
                <img
                  src={image}
                  alt={title}
                  style={{
                    position: 'absolute', inset: 0,
                    width: '100%', height: '100%', objectFit: 'cover',
                    transition: 'transform 0.5s ease',
                  }}
                  className="card-img"
                />
                {/* gradient overlay */}
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'linear-gradient(to top, rgba(20,10,5,0.75) 0%, rgba(20,10,5,0.1) 55%)',
                  transition: 'opacity 0.3s',
                }} />
                {/* text */}
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, right: 0,
                  padding: '24px',
                  zIndex: 2,
                }}>
                  <div style={{
                    display: 'inline-block',
                    background: 'var(--orange)',
                    color: '#fff',
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    padding: '4px 10px',
                    borderRadius: '4px',
                    marginBottom: '8px',
                  }}>
                    {title}
                  </div>
                  <p style={{
                    color: 'rgba(255,255,255,0.85)', fontSize: '14px',
                    margin: 0, lineHeight: 1.4,
                  }}>
                    {subtitle}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
