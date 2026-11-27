import Icon from '../icons/Icon'
import Polaroid from '../roster/Polaroid'
import './CrewCard.css'

export default function CrewCard({ member, isMe, wrapped }) {
  return (
    <div className={`crew-card ${member.joined ? '' : 'crew-card--pending'}`}>
      <Polaroid member={member} showStamp />
      {isMe && <span className="crew-card__you">that’s you!</span>}
      <p className="crew-card__meta">
        {!member.joined ? (
          <>
            <Icon name="bell" size={15} strokeWidth={2.2} />
            not signed up yet
          </>
        ) : wrapped ? (
          <>
            <Icon name="gift" size={15} strokeWidth={2.2} />
            gift wrapped
          </>
        ) : (
          <>
            <Icon name="tag" size={15} strokeWidth={2.2} />
            still shopping
          </>
        )}
      </p>
    </div>
  )
}
