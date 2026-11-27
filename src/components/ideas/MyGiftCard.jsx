import SketchBox from '../sketch/SketchBox'
import SketchButton from '../sketch/SketchButton'
import SketchMeter from '../sketch/SketchMeter'
import HandCheckbox from '../sketch/HandCheckbox'
import GiftBox from '../doodles/GiftBox'
import Icon from '../icons/Icon'
import './MyGiftCard.css'

export default function MyGiftCard({ swap, total, budget, busy, onRelease, onToggleReady }) {
  const { my_idea: mine, gift_ready: ready, wrapped } = swap

  return (
    <SketchBox className="my-gift" seed={1407}>
      <GiftBox className="my-gift__doodle" />
      <h2 className="my-gift__title">Your gift</h2>

      {mine ? (
        <div className="my-gift__pick">
          <p className="my-gift__label">You’re bringing</p>
          <p className="my-gift__body">
            {mine.body}
            {mine.link && (
              <>
                {' '}
                <a href={mine.link} target="_blank" rel="noreferrer noopener" className="wish-line__link">link ↗</a>
              </>
            )}
          </p>
          <button type="button" className="link-button my-gift__release" onClick={onRelease} disabled={busy}>
            Changed your mind? Put it back on the board
          </button>
        </div>
      ) : (
        <p className="my-gift__empty">
          Pick an idea from the board, or add your own and tick <em>I’m buying this myself</em>.
          Already bought something? Just tick it as wrapped below.
        </p>
      )}

      <button
        type="button"
        className={`my-gift__ready ${ready ? 'is-ready' : ''}`}
        onClick={onToggleReady}
        disabled={busy}
        aria-pressed={ready}
      >
        <HandCheckbox checked={ready} size={34} />
        <span>
          <strong>My gift is wrapped</strong>
          <small>Around {budget}, no name tag</small>
        </span>
      </button>

      <div className="my-gift__meter">
        <p><strong>{wrapped.length}</strong> of {total} gifts wrapped so far</p>
        <SketchMeter value={wrapped.length} max={Math.max(total, 1)} color="var(--berry)" label="Gifts wrapped" />
      </div>

      <p className="my-gift__privacy">
        <Icon name="shield" size={20} />
        <span>
          Nobody sees what you picked, not even the head elf. Ideas vanish from the board once someone
          claims them, so the pile stays a surprise.
        </span>
      </p>
    </SketchBox>
  )
}
