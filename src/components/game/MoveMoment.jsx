import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import ConfettiBurst from '../home/ConfettiBurst'
import MiniAvatar from './MiniAvatar'
import { firstName } from '../../lib/names'
import { openCheer, stealCheer } from './gameCopy'

// The big moment that pops up on every phone after a move.
export default function MoveMoment({ move, game, onDone }) {
  const steal = move.kind === 'steal'
  const gift = steal ? game.gifts.find((g) => g.id === move.gift_id) : null
  const lockedNow = gift?.locked

  return createPortal(
    <motion.div
      className={`move-moment ${steal ? 'is-steal' : 'is-open'}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
      onClick={onDone}
    >
      <ConfettiBurst count={steal ? 36 : 60} />
      <motion.div
        className="move-moment__card"
        initial={{ scale: 0.3, rotate: steal ? 12 : -10 }}
        animate={{ scale: 1, rotate: steal ? -3 : 2 }}
        transition={{ type: 'spring', stiffness: 320, damping: 14 }}
      >
        <motion.p
          className="move-moment__cheer"
          initial={{ scale: 2.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, type: 'spring', stiffness: 400, damping: 12 }}
        >
          {steal ? `🚨 ${stealCheer(move.id)}` : `🎁 ${openCheer(move.id)}`}
        </motion.p>
        <div className="move-moment__faces">
          <MiniAvatar person={move.actor} size={86} />
          {steal && (
            <>
              <motion.span
                className="move-moment__arrow"
                animate={{ x: [-6, 6, -6] }}
                transition={{ repeat: Infinity, duration: 0.6 }}
              >
                ⟵
              </motion.span>
              <MiniAvatar person={move.victim} size={70} className="is-victim" />
            </>
          )}
        </div>
        <p className="move-moment__text">
          {steal ? (
            <><strong>{firstName(move.actor.name)}</strong> swiped the <strong>{move.label}</strong> from {firstName(move.victim.name)}!</>
          ) : (
            <><strong>{firstName(move.actor.name)}</strong> unwrapped…</>
          )}
        </p>
        {!steal && (
          <motion.p
            className="move-moment__gift"
            initial={{ opacity: 0, y: 20, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.7, type: 'spring', stiffness: 300, damping: 12 }}
          >
            {move.label}!
          </motion.p>
        )}
        {lockedNow && (
          <motion.p className="move-moment__lock" initial={{ opacity: 0, scale: 2 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.8 }}>
            🔒 That was steal #2. It’s locked for good!
          </motion.p>
        )}
      </motion.div>
    </motion.div>,
    document.body,
  )
}
