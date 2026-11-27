import { motion } from 'motion/react'
import ConfettiBurst from '../home/ConfettiBurst'
import MiniAvatar from './MiniAvatar'
import { firstName } from '../../lib/names'

function topBy(entries) {
  const counts = new Map()
  entries.forEach((p) => p && counts.set(p.id, { person: p, n: (counts.get(p.id)?.n ?? 0) + 1 }))
  const best = Math.max(0, ...[...counts.values()].map((c) => c.n))
  return { n: best, people: [...counts.values()].filter((c) => c.n === best && best > 0).map((c) => c.person) }
}

const names = (people) => people.map((p) => firstName(p.name)).join(' & ')

export function awards(game) {
  const steals = game.log.filter((l) => l.kind === 'steal')
  const thief = topBy(steals.map((l) => l.actor))
  const robbed = topBy(steals.map((l) => l.victim))
  const maxSteals = Math.max(0, ...game.gifts.map((g) => g.steals))
  const wanted = game.gifts.filter((g) => g.steals === maxSteals && maxSteals > 0)
  // Never robbed, still holding the very gift they unwrapped: only special when it's a small group.
  const robbedIds = new Set(steals.map((l) => l.victim?.id))
  const loyal = game.gifts.filter((g) => g.holder?.id === g.opened_by?.id && !robbedIds.has(g.holder?.id))

  return [
    wanted.length && { emoji: '🏆', title: 'Most wanted gift', text: `${wanted.map((g) => g.label).join(', ')} (stolen ${maxSteals}×)` },
    thief.n && { emoji: '🦹', title: 'Master thief', text: `${names(thief.people)} (${thief.n} ${thief.n === 1 ? 'steal' : 'steals'})` },
    robbed.n && { emoji: '😭', title: 'Most robbed', text: `${names(robbed.people)} (lost ${robbed.n} ${robbed.n === 1 ? 'gift' : 'gifts'})` },
    loyal.length > 0 && loyal.length <= 3 && {
      emoji: '🫶',
      title: 'Never let go',
      text: `${names(loyal.map((g) => g.holder))} kept the gift they unwrapped, untouched`,
    },
  ].filter(Boolean)
}

export default function FinalHaul({ game }) {
  const holders = new Map(game.gifts.map((g) => [g.holder?.id, g]))

  return (
    <div className="final-haul">
      <ConfettiBurst count={80} />
      <h2 className="game-title">The final haul 🎉</h2>
      <p className="game-note">Every gift is open. This is what everyone takes home tonight!</p>
      <motion.ul
        className="final-haul__grid"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      >
        {game.order.map((person) => (
          <motion.li key={person.id} className="final-haul__item" variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>
            <MiniAvatar person={person} size={56} />
            <span className="final-haul__name">{firstName(person.name)}</span>
            <span className="final-haul__gift">{holders.get(person.id)?.label ?? '—'}</span>
          </motion.li>
        ))}
      </motion.ul>
      <ul className="final-haul__awards">
        {awards(game).map((a) => (
          <li key={a.title}>
            <span className="final-haul__emoji">{a.emoji}</span>
            <span><strong>{a.title}</strong><br />{a.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
