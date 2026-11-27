import PageHeader from '../components/shell/PageHeader'
import Highlight from '../components/sketch/Highlight'
import SketchBox from '../components/sketch/SketchBox'
import Chip from '../components/common/Chip'
import Loader from '../components/common/Loader'
import FactStrip from '../components/common/FactStrip'
import EventSettings from '../components/admin/EventSettings'
import MemberManager from '../components/admin/MemberManager'
import AccessCodeSettings from '../components/admin/AccessCodeSettings'
import { formatSwapDate } from '../lib/dates'
import '../components/admin/AdminSection.css'
import './HqPage.css'

export default function HqPage({ session, roster, onRosterChange, swap }) {
  if (!roster) return <Loader />
  const { token, refresh } = session
  const { members, event } = roster
  const state = swap.state
  const joined = members.filter((m) => m.joined).length

  return (
    <section className="hq-page">
      <PageHeader
        kicker="Head elf only"
        title={<>Elf <Highlight>HQ</Highlight></>}
        subtitle="Tweak the details, look after the crew and get ready for game night."
        aside={<Chip icon="hat" tone="berry">Admin</Chip>}
      />

      <FactStrip
        seed={919}
        className="hq-stats"
        facts={[
          { icon: 'crew', label: 'Signed up', value: `${joined} / ${members.length}`, tone: 'pine' },
          { icon: 'gift', label: 'Gifts wrapped', value: `${state?.wrapped?.length ?? 0} / ${members.length}`, tone: 'berry' },
          { icon: 'list', label: 'Ideas free', value: state ? `${state.ideas.length}` : '…', tone: 'gold' },
        ]}
      />

      <div className="hq-page__grid">
        <SketchBox className="hq-page__card" fill="#fff6df" seed={4242}>
          <div className="admin-section">
            <h3>Game night</h3>
            <p className="admin-section__note">
              On {formatSwapDate(event.exchange_date)} open the <strong>Game</strong> tab: tick who’s at the table,
              shuffle the turn order, then tap in each move. Everyone can follow along live on their own phone.
            </p>
            <p className="admin-section__note">
              You can remove any idea from the board (the × next to it), for example a duplicate.
            </p>
          </div>
        </SketchBox>
        <SketchBox className="hq-page__card" seed={4245}>
          <AccessCodeSettings token={token} code={session.data.access_code} onSaved={refresh} />
        </SketchBox>
        <SketchBox className="hq-page__card hq-page__card--wide" seed={4243}>
          <EventSettings token={token} event={event} onRosterChange={onRosterChange} />
        </SketchBox>
        <SketchBox className="hq-page__card hq-page__card--wide" seed={4244}>
          <MemberManager token={token} members={members} wrapped={state?.wrapped ?? []} onRosterChange={onRosterChange} />
        </SketchBox>
      </div>
    </section>
  )
}
