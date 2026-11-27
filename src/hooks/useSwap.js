import { useCallback, useEffect, useRef, useState } from 'react'
import { swapApi } from '../lib/api'

const POLL_MS = 15000

// The idea board and wrapped check-in, kept fresh while the page is open so claimed ideas
// disappear for everyone within a few seconds.
export function useSwap(token) {
  const [state, setState] = useState(null)
  const [error, setError] = useState(null)
  const alive = useRef(true)

  const refresh = useCallback(async () => {
    if (!token) return
    try {
      const next = await swapApi.state(token)
      if (alive.current) {
        setState(next)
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
    window.addEventListener('focus', tick)
    return () => {
      alive.current = false
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
      window.removeEventListener('focus', tick)
    }
  }, [refresh])

  // Every swap action returns the fresh state, so the screen updates straight away.
  const apply = useCallback((next) => setState(next), [])

  return { state, error, refresh, apply }
}
