import { useState } from 'react'
import { motion } from 'motion/react'
import PageHeader from '../components/shell/PageHeader'
import Highlight from '../components/sketch/Highlight'
import Icon from '../components/icons/Icon'
import Loader from '../components/common/Loader'
import CrewMeter from '../components/crew/CrewMeter'
import CrewFilters from '../components/crew/CrewFilters'
import CrewCard from '../components/crew/CrewCard'
import { crewCounts, filterCrew } from '../components/crew/crewFilterRules'
import './CrewPage.css'

export default function CrewPage({ session, roster, details, swap }) {
  const [filter, setFilter] = useState('all')
  if (!roster) return <Loader />

  const { me } = session.data
  const { members } = roster
  const counts = crewCounts(members)
  const wrapped = new Set(swap.state?.wrapped ?? [])
  const shown = filterCrew(members, filter)

  return (
    <section className="crew-page">
      <PageHeader
        kicker={details.title}
        title={<>Meet the <Highlight>crew</Highlight></>}
        subtitle={counts.pending
          ? `${counts.pending} still to sign up. Give them a friendly nudge!`
          : `Everyone’s in! ${wrapped.size} of ${counts.all} gifts wrapped so far.`}
        aside={<CrewMeter joined={counts.joined} total={counts.all} />}
      />

      <CrewFilters value={filter} counts={counts} onChange={setFilter} />

      <motion.ul
        key={filter}
        className="crew-page__grid"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.035 } } }}
      >
        {shown.map((member) => (
          <li key={member.id}>
            <CrewCard
              member={member}
              isMe={member.id === me.id}
              wrapped={wrapped.has(member.id)}
            />
          </li>
        ))}
      </motion.ul>

      {shown.length === 0 && <p className="crew-page__empty">Nobody here. Everyone’s signed up!</p>}

      <p className="crew-page__footnote">
        <Icon name="shield" size={18} />
        The crew only sees who’s signed up and whose gift is wrapped. Nobody sees what anyone is bringing.
      </p>
    </section>
  )
}
