import { useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import PageHeader from '../components/shell/PageHeader'
import Highlight from '../components/sketch/Highlight'
import SketchBox from '../components/sketch/SketchBox'
import SketchButton from '../components/sketch/SketchButton'
import Loader from '../components/common/Loader'
import GiftBox from '../components/doodles/GiftBox'
import DrawOverlay from '../components/admin/DrawOverlay'
import GameSetup from '../components/game/GameSetup'
import TurnCard from '../components/game/TurnCard'
import GiftTable, { canSteal } from '../components/game/GiftTable'
import OrderStrip from '../components/game/OrderStrip'
import MoveMoment from '../components/game/MoveMoment'
import FinalHaul from '../components/game/FinalHaul'
import { gameApi } from '../lib/api'
import { formatSwapDate, wait } from '../lib/dates'
import { firstName } from '../lib/names'
import { useGame } from '../hooks/useGame'
import { useToast } from '../context/toast'
import { useConfirm } from '../context/confirm'
import './GamePage.css'

export default function GamePage({ session, roster, details }) {
  const { token } = session
  const { me } = session.data
  const { game, error, refresh, apply } = useGame(token)
  const toast = useToast()
  const confirm = useConfirm()
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState('idle')        // idle | open | steal (head elf only)
  const [label, setLabel] = useState('')
  const [moment, setMoment] = useState(null)
  const [shuffling, setShuffling] = useState(false)
  const [revealOrder, setRevealOrder] = useState(false)
  const lastMove = useRef(undefined)
  const lastStatus = useRef(undefined)

  // Pop the big moment on every phone when a new move arrives, and the shuffle when the game starts.
  useEffect(() => {
    if (!game) return
    const top = game.log?.[0]?.id ?? 0
    if (lastMove.current !== undefined && top > lastMove.current) setMoment(game.log[0])
    lastMove.current = top
    if (lastStatus.current === 'none' && game.status === 'playing' && game.gifts.length === 0) {
      setShuffling(true)
      wait(2600).then(() => {
        setShuffling(false)
        setRevealOrder(true)
      })
    }
    lastStatus.current = game.status
  }, [game])

  useEffect(() => {
    if (!moment) return undefined
    const id = setTimeout(() => setMoment(null), 3600)
    return () => clearTimeout(id)
  }, [moment])

  useEffect(() => setMode('idle'), [game?.version])

  if (error && !game) {
    return (
      <section className="game-page">
        <p className="game-page__setup">
          {error.code === 'not_set_up'
            ? <>Game night isn’t switched on yet. The head elf needs to run <code>supabase/04_game_night.sql</code> in Supabase.</>
            : <>The game couldn’t load: {error.message}</>}
          <br />
          <small>Details for the head elf: <code>{error.code || 'unknown'}</code></small>
          <br />
          <button type="button" className="link-button" onClick={refresh}>try again</button>
        </p>
      </section>
    )
  }
  if (!game) return <Loader />

  const act = async (action) => {
    setBusy(true)
    try {
      apply(await action())
      return true
    } catch (err) {
      toast(err.message, 'error')
      refresh()
      return false
    } finally {
      setBusy(false)
    }
  }

  const start = (players) => act(() => gameApi.start(token, players))

  const open = async (event) => {
    event.preventDefault()
    if (await act(() => gameApi.open(token, game.version, label))) setLabel('')
  }

  const steal = async (gift) => {
    const ok = await confirm({
      title: `${firstName(game.current.name)} steals the ${gift.label}?`,
      body: `${firstName(gift.holder.name)} loses it and goes next.${gift.steals + 1 >= game.max_steals ? ' This is its last steal: it locks after this!' : ''}`,
      confirmLabel: 'Steal it! 🦹',
    })
    if (ok) act(() => gameApi.steal(token, game.version, gift.id))
  }

  const undo = async () => {
    const ok = await confirm({ title: 'Undo the last move?', body: 'The game goes back one step.', confirmLabel: 'Undo' })
    if (ok && await act(() => gameApi.undo(token))) toast('Last move undone')
  }

  const reset = async () => {
    const ok = await confirm({
      title: 'Start over?',
      body: 'This wipes the turn order and every move so far.',
      confirmLabel: 'Start over',
      tone: 'danger',
    })
    if (ok) act(() => gameApi.reset(token))
  }

  const admin = me.is_admin
  const anyStealable = game.status === 'playing' && game.gifts.some((g) => canSteal(game, g))
  const recent = (game.log ?? []).slice(0, 6)

  return (
    <section className="game-page">
      <PageHeader
        kicker={`Game night · ${formatSwapDate(details.exchange_date)}`}
        title={<>Open it or <Highlight>steal it</Highlight></>}
        subtitle={game.status === 'playing'
          ? 'Follow along live. Shout your choice when it’s your turn!'
          : 'One pile of mystery gifts, a random turn order and plenty of stealing.'}
      />

      {game.status === 'none' && (
        <SketchBox className="game-card" seed={2001}>
          {admin ? (
            <GameSetup members={roster?.members ?? []} busy={busy} onStart={(players) => { setShuffling(true); start(players) }} />
          ) : (
            <div className="game-waiting">
              <GiftBox className="game-waiting__gift" />
              <h2 className="game-title">The game hasn’t started yet</h2>
              <p className="game-note">
                The head elf shuffles the turn order at the table. Keep this page open: it updates by itself.
              </p>
            </div>
          )}
        </SketchBox>
      )}

      {game.status === 'playing' && (
        <div className="game-page__grid">
          <div className="game-page__main">
            <SketchBox className="game-card game-card--turn" seed={2002} fill="#fff6df">
              <TurnCard game={game} />
              {admin ? (
                <div className="game-controls">
                  {mode === 'idle' && (
                    <div className="game-controls__choices">
                      <SketchButton variant="primary" size="lg" disabled={busy} onClick={() => setMode('open')}>
                        🎁 Unwrap a gift
                      </SketchButton>
                      <SketchButton variant="pine" size="lg" disabled={busy || !anyStealable} onClick={() => setMode('steal')}>
                        🦹 Steal a gift
                      </SketchButton>
                    </div>
                  )}
                  {mode === 'open' && (
                    <form className="game-controls__open" onSubmit={open}>
                      <label htmlFor="gift-label">What’s inside?</label>
                      <input
                        id="gift-label"
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        placeholder="e.g. fancy olive oil"
                        maxLength={60}
                        autoFocus
                        autoComplete="off"
                      />
                      <div className="game-controls__row">
                        <SketchButton type="submit" variant="primary" disabled={busy}>Reveal! ✨</SketchButton>
                        <button type="button" className="link-button" onClick={() => setMode('idle')}>back</button>
                      </div>
                    </form>
                  )}
                  {mode === 'steal' && (
                    <div className="game-controls__steal">
                      <p>Tap the gift {firstName(game.current.name)} wants to steal ↓</p>
                      <button type="button" className="link-button" onClick={() => setMode('idle')}>back</button>
                    </div>
                  )}
                  <div className="game-controls__meta">
                    <button type="button" className="link-button" onClick={undo} disabled={busy || !game.log?.length}>↩ undo last move</button>
                    <button type="button" className="link-button" onClick={reset} disabled={busy}>start over</button>
                  </div>
                </div>
              ) : (
                <p className="game-note game-note--center">The head elf taps in each move. Shout your choice!</p>
              )}
            </SketchBox>

            <SketchBox className="game-card" seed={2003}>
              <h2 className="game-title game-title--small">On the table</h2>
              {game.gifts.length === 0 && <p className="game-note">No gifts open yet. Here comes the first one!</p>}
              <GiftTable game={game} stealing={mode === 'steal'} onPick={steal} />
            </SketchBox>
          </div>

          <aside className="game-page__side">
            <SketchBox className="game-card" seed={2004}>
              <h2 className="game-title game-title--small">Turn order</h2>
              <OrderStrip game={game} reveal={revealOrder} />
            </SketchBox>
            {recent.length > 0 && (
              <SketchBox className="game-card" seed={2005}>
                <h2 className="game-title game-title--small">What just happened</h2>
                <ul className="game-log">
                  {recent.map((l) => (
                    <li key={l.id}>
                      {l.kind === 'steal'
                        ? <>🦹 <strong>{firstName(l.actor.name)}</strong> stole the {l.label} from {firstName(l.victim.name)}</>
                        : <>🎁 <strong>{firstName(l.actor.name)}</strong> unwrapped {l.label}</>}
                    </li>
                  ))}
                </ul>
              </SketchBox>
            )}
          </aside>
        </div>
      )}

      {game.status === 'done' && (
        <SketchBox className="game-card" seed={2006}>
          <FinalHaul game={game} />
          {admin && (
            <div className="game-controls__meta">
              <button type="button" className="link-button" onClick={undo} disabled={busy}>↩ undo last move</button>
              <button type="button" className="link-button" onClick={reset} disabled={busy}>start over</button>
            </div>
          )}
        </SketchBox>
      )}

      <AnimatePresence>
        {shuffling && <DrawOverlay key="shuffle" names={(game.order?.length ? game.order : roster?.members ?? []).map((m) => firstName(m.name))} />}
      </AnimatePresence>
      <AnimatePresence>
        {moment && !shuffling && <MoveMoment key={moment.id} move={moment} game={game} onDone={() => setMoment(null)} />}
      </AnimatePresence>
    </section>
  )
}
