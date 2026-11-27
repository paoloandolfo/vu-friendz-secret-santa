import { AnimatePresence, motion } from 'motion/react'
import MiniAvatar from './MiniAvatar'
import Icon from '../icons/Icon'
import { firstName } from '../../lib/names'

export function canSteal(game, gift) {
  return gift.holder?.id !== game.current?.id && !gift.locked && gift.id !== game.blocked_gift
}

export default function GiftTable({ game, stealing, onPick }) {
  const wrapped = Math.max(game.total - game.gifts.length, 0)

  return (
    <div className="gift-table">
      <ul className="gift-table__grid">
        <AnimatePresence initial={false}>
          {game.gifts.map((gift) => {
            const stealable = stealing && canSteal(game, gift)
            const Tag = stealable ? motion.button : motion.div
            return (
              <motion.li key={gift.id} layout initial={{ opacity: 0, scale: 0.6, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}>
                <Tag
                  type={stealable ? 'button' : undefined}
                  className={`gift-tile ${gift.locked ? 'is-locked' : ''} ${stealing && !stealable ? 'is-dim' : ''} ${stealable ? 'is-stealable' : ''}`}
                  onClick={stealable ? () => onPick(gift) : undefined}
                  whileHover={stealable ? { y: -4, rotate: -1 } : undefined}
                  whileTap={stealable ? { scale: 0.96 } : undefined}
                >
                  <span className="gift-tile__label">{gift.label}</span>
                  <span className="gift-tile__holder">
                    <MiniAvatar person={gift.holder} size={30} />
                    {firstName(gift.holder?.name ?? '')}
                  </span>
                  <span className="gift-tile__steals" aria-label={`Stolen ${gift.steals} of ${game.max_steals} times`}>
                    {gift.locked
                      ? <><Icon name="lock" size={14} strokeWidth={2.4} /> locked</>
                      : Array.from({ length: game.max_steals }, (_, i) => (
                        <span key={i} className={`gift-tile__dot ${i < gift.steals ? 'is-used' : ''}`} />
                      ))}
                    {!gift.locked && gift.steals > 0 && <small>stolen {gift.steals}×</small>}
                  </span>
                  {gift.id === game.blocked_gift && <span className="gift-tile__flag">just swiped!</span>}
                </Tag>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
      {wrapped > 0 && (
        <div className="gift-table__pile" aria-label={`${wrapped} gifts still wrapped`}>
          {Array.from({ length: wrapped }, (_, i) => (
            <span key={i} className="pile-box" style={{ '--tilt': `${((i * 37) % 14) - 7}deg` }} />
          ))}
          <span className="gift-table__pile-label">{wrapped} still in the pile</span>
        </div>
      )}
    </div>
  )
}
