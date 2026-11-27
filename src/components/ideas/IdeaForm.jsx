import { useEffect, useRef, useState } from 'react'
import SketchButton from '../sketch/SketchButton'
import IdeaChips from '../wishes/IdeaChips'
import { WISH_IDEAS as IDEAS } from '../wishes/wishIdeas'
import '../wishes/WishForm.css'

export default function IdeaForm({ onAdd, busy, taken = [] }) {
  const inputRef = useRef(null)
  const [body, setBody] = useState('')
  const [link, setLink] = useState('')
  const [showLink, setShowLink] = useState(false)
  const [secret, setSecret] = useState(false)
  const [idea, setIdea] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setIdea((i) => (i + 1) % IDEAS.length), 3200)
    return () => clearInterval(id)
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    if (!body.trim()) return
    if (await onAdd(body, link, secret)) {
      setBody('')
      setLink('')
      setShowLink(false)
      setSecret(false)
    }
  }

  return (
    <form className="wish-form idea-form" onSubmit={submit}>
      <label className="visually-hidden" htmlFor="idea-body">New gift idea</label>
      <input
        ref={inputRef}
        id="idea-body"
        className="wish-form__input"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={`e.g. ${IDEAS[idea]}`}
        maxLength={120}
        disabled={busy}
        autoComplete="off"
      />

      {showLink ? (
        <>
          <label className="visually-hidden" htmlFor="idea-link">Link (optional)</label>
          <input
            id="idea-link"
            className="wish-form__input wish-form__input--link"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="paste a link (optional)"
            disabled={busy}
            autoComplete="off"
            inputMode="url"
          />
        </>
      ) : (
        <button type="button" className="link-button wish-form__link-toggle" onClick={() => setShowLink(true)}>
          + add a link
        </button>
      )}

      <label className="idea-form__secret" htmlFor="idea-secret">
        <input id="idea-secret" type="checkbox" checked={secret} onChange={(e) => setSecret(e.target.checked)} disabled={busy} />
        <span>
          <strong>I’m buying this myself.</strong> Keep it off the board, so it stays a surprise.
        </span>
      </label>

      <SketchButton type="submit" variant="pine" size="sm" disabled={busy || !body.trim()} className="wish-form__submit">
        {busy ? 'Adding…' : secret ? 'Reserve it secretly' : '+ add to the board'}
      </SketchButton>

      {!body && (
        <IdeaChips
          taken={taken}
          onPick={(picked) => {
            setBody(picked)
            inputRef.current?.focus()
          }}
        />
      )}
    </form>
  )
}
