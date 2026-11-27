import { useCallback, useEffect, useRef, useState } from 'react'
import { gameApi } from '../lib/api'

const POLL_MS = 2500

// Live game state. Polls every couple of seconds while the page is visible, so everyone's phone
// follows the head elf's moves.
export function useGame(token) {
  const [game, setGame] = useState(null)
  const [error, setError] = useState(null)
  const alive = useRef(true)

  const refresh = useCallback(async () => {
    if (!token) return
    try {
      const next = await gameApi.state(token)
      if (alive.current) {
        setGame(next)
        setError(null)
      }
    } catch (err) {
      if (alive.current) setError(err)
    }
  }, [token])

  useEffect(() => {
    alive.current = true
    refresh()
    const tick = () => document.visibilityState === 'visible' && refresh()
    const id = setInterval(tick, POLL_MS)
    document.addEventListener('visibilitychange', tick)
    return () => {
      alive.current = false
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [refresh])

  return { game, error, refresh, apply: setGame }
}
