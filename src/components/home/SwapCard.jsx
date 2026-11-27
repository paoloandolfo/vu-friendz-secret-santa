import GiftBox from '../doodles/GiftBox'
import SketchMeter from '../sketch/SketchMeter'
import Icon from '../icons/Icon'
import './MissionCard.css'
import './SwapCard.css'

const RULES = [
  { icon: 'refresh', text: 'Turns go in a random order, shuffled by the app on the night.' },
  { icon: 'gift', text: 'The first person opens a gift. After that, on your turn: unwrap a new one from the pile, or steal one that’s already open.' },
  { icon: 'bell', text: 'Gift stolen? You go straight away: open a new one or steal someone else’s (not the one just taken from you).' },
  { icon: 'lock', text: 'A gift can be stolen 2 times. After that it’s locked with whoever holds it.' },
  { icon: 'heart', text: 'Whatever you’re holding when the last gift is open is yours to keep.' },
]

export default function SwapCard({ roster, swap }) {
  const total = roster?.members?.length ?? 0
  const wrapped = swap?.wrapped?.length ?? 0

  return (
    <div className="swap-card">
      <p className="mission-card__kicker">Game night</p>
      <h2 className="mission-card__title">Open it or steal it</h2>
      <GiftBox className="swap-card__gift" />
      {total > 0 && (
        <div className="swap-card__meter">
          <p><strong>{wrapped}</strong> of {total} gifts wrapped so far</p>
          <SketchMeter value={wrapped} max={total} color="var(--berry)" label="Gifts wrapped" />
        </div>
      )}
      <ul className="swap-card__rules">
        {RULES.map((rule) => (
          <li key={rule.icon}>
            <Icon name={rule.icon} size={20} />
            <span>{rule.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
