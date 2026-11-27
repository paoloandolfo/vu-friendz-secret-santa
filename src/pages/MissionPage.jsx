import PageHeader from '../components/shell/PageHeader'
import Highlight from '../components/sketch/Highlight'
import SketchBox from '../components/sketch/SketchBox'
import SwapCard from '../components/home/SwapCard'
import MissionFacts from '../components/mission/MissionFacts'
import MissionChecklist from '../components/mission/MissionChecklist'
import { missionSteps } from '../components/mission/missionSteps'
import { firstName } from '../lib/names'
import './MissionPage.css'

export default function MissionPage({ session, roster, details, swap, navigate }) {
  const { me } = session.data
  const steps = missionSteps({ details, swap: swap.state })

  return (
    <section className="mission-page">
      <PageHeader
        kicker={`Ho ho ho, ${firstName(me.name)}!`}
        title={<>One mystery gift, <Highlight>one big pile</Highlight></>}
        subtitle={`Everyone brings one wrapped gift around ${details.budget}. On game night we take turns to unwrap a new one or steal one that’s already open.`}
      />
      <div className="mission-page__grid">
        <SketchBox className="mission-card" seed={1225}>
          <SwapCard roster={roster} swap={swap.state} />
        </SketchBox>
        <aside className="mission-page__side">
          <MissionFacts details={details} />
          <MissionChecklist steps={steps} onNavigate={navigate} />
        </aside>
      </div>
    </section>
  )
}
