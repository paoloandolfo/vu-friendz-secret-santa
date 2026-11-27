import { motion } from 'motion/react'
import MiniAvatar from './MiniAvatar'
import { firstName } from '../../lib/names'

// Turn order: people before the current fresh turn have had their go; the next one is highlighted.
export default function OrderStrip({ game, reveal = false }) {
  const done = game.status === 'done'
  const freshTurn = game.next_index - 1

  return (
    <motion.ol
      className="order-strip"
      initial={reveal ? 'hidden' : false}
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.18 } } }}
    >
      {game.order.map((person, i) => {
        const pos = i + 1
        const state = done ? 'played'
          : person.id === game.current?.id ? 'now'
            : pos <= freshTurn ? 'played'
              : pos === game.next_index ? 'next' : 'waiting'
        return (
          <motion.li
            key={person.id}
            className={`order-strip__item is-${state}`}
            variants={{ hidden: { opacity: 0, y: 30, scale: 0.6 }, show: { opacity: 1, y: 0, scale: 1 } }}
            transition={{ type: 'spring', stiffness: 300, damping: 16 }}
          >
            <span className="order-strip__num">{pos}</span>
            <MiniAvatar person={person} size={44} />
            <span className="order-strip__name">{firstName(person.name)}</span>
            {state === 'now' && <span className="order-strip__tag">now</span>}
            {state === 'next' && <span className="order-strip__tag">next</span>}
          </motion.li>
        )
      })}
    </motion.ol>
  )
}
