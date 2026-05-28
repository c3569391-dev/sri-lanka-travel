export type Attraction = {
  id: string
  name: string
  city: string
  description: string | null
  price_min: number | null
  price_max: number | null
  image_url: string | null
  lat: number | null
  lng: number | null
  created_at: string
}

export type Hotel = {
  id: string
  name: string
  city: string
  description: string | null
  rating: number | null
  price_min: number | null
  price_max: number | null
  image_url: string | null
  lat: number | null
  lng: number | null
  created_at: string
}

export type Restaurant = {
  id: string
  name: string
  city: string
  description: string | null
  rating: number | null
  price_min: number | null
  price_max: number | null
  image_url: string | null
  lat: number | null
  lng: number | null
  created_at: string
}
