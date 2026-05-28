import { createClient } from '@supabase/supabase-js'

// ── env check ────────────────────────────────────────────────────────────────

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error(`
Missing environment variables. Make sure .env.local contains:

  NEXT_PUBLIC_SUPABASE_URL=...
  SUPABASE_SERVICE_ROLE_KEY=...

Find SUPABASE_SERVICE_ROLE_KEY in:
  Supabase dashboard → Project Settings → API → service_role (secret)
`)
  process.exit(1)
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false },
})

// ── helpers ──────────────────────────────────────────────────────────────────

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function geocode(name, city) {
  const query = `${name}, ${city}, Sri Lanka`
  const encoded = encodeURIComponent(query)
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encoded}&format=json&limit=1`,
    { headers: { 'User-Agent': 'sri-lanka-travel-app/1.0 (geocode-script)' } }
  )
  if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`)
  const data = await res.json()
  if (!data.length) return null
  return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
}

async function processTable(table) {
  console.log(`\n── ${table} ─────────────────────`)

  const { data, error } = await supabase
    .from(table)
    .select('id, name, city, lat, lng')
    .or('lat.is.null,lng.is.null')

  if (error) {
    console.error(`  Error fetching ${table}:`, error.message)
    return
  }
  if (!data.length) {
    console.log('  All records already have coordinates.')
    return
  }

  console.log(`  ${data.length} record(s) missing coordinates.`)
  let updated = 0
  const skipped = []

  for (const row of data) {
    await sleep(1100) // Nominatim: ≥ 1 s between requests

    let coords
    try {
      coords = await geocode(row.name, row.city)
    } catch (err) {
      console.warn(`  [SKIP] ${row.name} — fetch error: ${err.message}`)
      skipped.push(row.name)
      continue
    }

    if (!coords) {
      console.warn(`  [SKIP] ${row.name}, ${row.city} — not found on Nominatim`)
      skipped.push(`${row.name} (${row.city})`)
      continue
    }

    const { error: updateError } = await supabase
      .from(table)
      .update({ lat: coords.lat, lng: coords.lng })
      .eq('id', row.id)

    if (updateError) {
      console.warn(`  [SKIP] ${row.name} — update failed: ${updateError.message}`)
      skipped.push(row.name)
    } else {
      console.log(`  [OK]   ${row.name} → ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`)
      updated++
    }
  }

  console.log(`  Done: ${updated} updated, ${skipped.length} skipped.`)
  if (skipped.length) {
    console.log('  Skipped:', skipped.join(', '))
  }
}

// ── main ─────────────────────────────────────────────────────────────────────

console.log('Geocoding missing lat/lng via Nominatim (OpenStreetMap)...')
for (const table of ['attractions', 'hotels', 'restaurants']) {
  await processTable(table)
}
console.log('\nAll done.')
