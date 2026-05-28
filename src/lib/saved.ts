export type SavedKind = 'attraction' | 'hotel' | 'restaurant'

export type SavedItem = {
  id: string
  kind: SavedKind
}

const KEY = 'sri-lanka-saved'

export function getSaved(): SavedItem[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function isSaved(id: string, kind: SavedKind): boolean {
  return getSaved().some((s) => s.id === id && s.kind === kind)
}

export function toggleSaved(id: string, kind: SavedKind): boolean {
  const current = getSaved()
  const exists = current.some((s) => s.id === id && s.kind === kind)
  const next = exists
    ? current.filter((s) => !(s.id === id && s.kind === kind))
    : [...current, { id, kind }]
  localStorage.setItem(KEY, JSON.stringify(next))
  return !exists
}
