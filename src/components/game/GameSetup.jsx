import { useState } from 'react'
import SketchButton from '../sketch/SketchButton'
import MiniAvatar from './MiniAvatar'
import { firstName } from '../../lib/names'

export default function GameSetup({ members, busy, onStart }) {
  const [playing, setPlaying] = useState(() => new Set(members.map((m) => m.id)))

  const toggle = (id) => setPlaying((current) => {
    const next = new Set(current)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })

  return (
    <div className="game-setup">
      <h2 className="game-title">Who’s playing tonight?</h2>
      <p className="game-note">
        Untick anyone who isn’t at the table. Each player brings one gift, so the pile will have {playing.size} gifts.
      </p>
      <ul className="game-setup__list">
        {members.map((m) => (
          <li key={m.id}>
            <label className={`game-setup__person ${playing.has(m.id) ? 'is-in' : ''}`}>
              <input type="checkbox" checked={playing.has(m.id)} onChange={() => toggle(m.id)} />
              <MiniAvatar person={m} size={40} />
              <span>{firstName(m.name)}</span>
            </label>
          </li>
        ))}
      </ul>
      <SketchButton variant="primary" size="lg" disabled={busy || playing.size < 2} onClick={() => onStart([...playing])}>
        🎩 Shuffle the turn order
      </SketchButton>
    </div>
  )
}
