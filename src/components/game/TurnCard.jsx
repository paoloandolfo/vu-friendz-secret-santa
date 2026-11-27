import { AnimatePresence, motion } from 'motion/react'
import MiniAvatar from './MiniAvatar'
import { firstName } from '../../lib/names'
import { pepTalk, robbedLine } from './gameCopy'

export default function TurnCard({ game }) {
  const { current, version, gifts, blocked_gift: blocked, total } = game
  const blockedGift = gifts.find((g) => g.id === blocked)
  const first = gifts.length === 0
  const name = firstName(current.name)

  return (
    <div className="turn-card">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${current.id}-${version}`}
          className="turn-card__inner"
          initial={{ opacity: 0, y: 30, rotate: -3, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95, transition: { duration: 0.15 } }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        >
          <motion.div
            className="turn-card__face"
            animate={{ rotate: [0, -6, 6, -3, 0] }}
            transition={{ delay: 0.35, duration: 0.7 }}
          >
            <MiniAvatar person={current} size={112} />
          </motion.div>
          <div className="turn-card__text">
            {blockedGift ? (
              <p className="turn-card__kicker">{name} {robbedLine(version)}</p>
            ) : (
              <p className="turn-card__kicker">{first ? 'And we’re off!' : pepTalk(version)}</p>
            )}
            <h2 className="turn-card__title">It’s <span>{name}</span>’s turn</h2>
            <p className="turn-card__hint">
              {first
                ? `${name} opens the very first gift. Nothing to steal yet!`
                : blockedGift
                  ? `Open a new gift, or steal a different one (not the ${blockedGift.label}).`
                  : 'Unwrap a new gift from the pile, or steal one that’s already open.'}
            </p>
            <p className="turn-card__count">{gifts.length} of {total} gifts open · {total - gifts.length} still wrapped</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
