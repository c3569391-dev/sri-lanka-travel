'use client'

import { useEffect, useState } from 'react'
import { isSaved, toggleSaved, type SavedKind } from '@/lib/saved'

type Props = { id: string; kind: SavedKind }

export default function SaveButton({ id, kind }: Props) {
  const [saved, setSaved] = useState(false)

  useEffect(() => { setSaved(isSaved(id, kind)) }, [id, kind])

  function handleClick(e: React.MouseEvent) {
    e.preventDefault()
    setSaved(toggleSaved(id, kind))
  }

  return (
    <button onClick={handleClick} style={{
      marginTop: '12px',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      padding: '6px 14px',
      borderRadius: '6px',
      fontSize: '13px',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.18s ease',
      border: saved ? '1.5px solid #2B8A3E' : '1.5px solid #E67817',
      background: saved ? '#2B8A3E' : 'transparent',
      color: saved ? '#fff' : '#E67817',
    }}>
      {saved ? '★ Saved' : '☆ Save'}
    </button>
  )
}
