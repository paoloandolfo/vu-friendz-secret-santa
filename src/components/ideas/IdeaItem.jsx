import { motion } from 'motion/react'
import WishLine from '../wishes/WishLine'
import Icon from '../icons/Icon'

export default function IdeaItem({ idea, index, busy, canRemove, onClaim, onHeart, onRemove }) {
  return (
    <motion.li
      layout
      className="idea-item"
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.22 } }}
    >
      <WishLine wish={idea} index={index} />
      <div className="idea-item__actions">
        <button
          type="button"
          className={`idea-item__heart ${idea.hearted ? 'is-on' : ''}`}
          onClick={onHeart}
          disabled={busy}
          aria-pressed={idea.hearted}
          aria-label={idea.hearted ? `Un-heart “${idea.body}”` : `Heart “${idea.body}”`}
          title="I’d love to unwrap this"
        >
          <Icon name="heart" size={17} strokeWidth={2.2} />
          {idea.hearts > 0 && <span>{idea.hearts}</span>}
        </button>
        <button type="button" className="idea-item__claim" onClick={onClaim} disabled={busy}>
          I’ll buy this
        </button>
        {canRemove && (
          <button
            type="button"
            className="idea-item__remove"
            onClick={onRemove}
            disabled={busy}
            aria-label={`Remove “${idea.body}”`}
            title="Remove"
          >
            ×
          </button>
        )}
      </div>
    </motion.li>
  )
}
