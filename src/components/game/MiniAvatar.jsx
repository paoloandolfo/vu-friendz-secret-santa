import { assetUrl } from '../../lib/assets'

export default function MiniAvatar({ person, size = 36, className = '' }) {
  if (!person) return null
  return (
    <span className={`mini-avatar ${className}`} style={{ width: size, height: size }}>
      {person.avatar_url
        ? <img src={assetUrl(person.avatar_url)} alt="" loading="lazy" />
        : <span>{person.name.charAt(0)}</span>}
    </span>
  )
}
