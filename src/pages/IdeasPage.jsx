import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import PageHeader from '../components/shell/PageHeader'
import Highlight from '../components/sketch/Highlight'
import Chip from '../components/common/Chip'
import Loader from '../components/common/Loader'
import NotebookPage from '../components/wishes/NotebookPage'
import IdeaItem from '../components/ideas/IdeaItem'
import IdeaForm from '../components/ideas/IdeaForm'
import MyGiftCard from '../components/ideas/MyGiftCard'
import { swapApi } from '../lib/api'
import { useToast } from '../context/toast'
import { useConfirm } from '../context/confirm'
import './IdeasPage.css'

export default function IdeasPage({ session, roster, details, swap }) {
  const toast = useToast()
  const confirm = useConfirm()
  const [busy, setBusy] = useState(null)
  const { token } = session
  const { me } = session.data

  if (swap.error && !swap.state) {
    return (
      <section className="ideas-page">
        <p className="ideas-page__setup">
          The idea board isn’t switched on yet. The head elf needs to run <code>supabase/03_gift_swap.sql</code> in Supabase.
        </p>
      </section>
    )
  }
  if (!swap.state) return <Loader />

  const state = swap.state
  const total = roster?.members?.length ?? 0

  const act = async (key, action, success) => {
    setBusy(key)
    try {
      swap.apply(await action())
      if (success) toast(success)
      return true
    } catch (err) {
      toast(err.message, 'error')
      if (err.code === 'idea_taken' || err.code === 'idea_gone') swap.refresh()
      return false
    } finally {
      setBusy(null)
    }
  }

  const claim = async (idea) => {
    if (state.my_idea) {
      const ok = await confirm({
        title: 'Swap your pick?',
        body: `“${state.my_idea.body}” goes back on the board and you’ll buy “${idea.body}” instead.`,
        confirmLabel: 'Swap it',
      })
      if (!ok) return
    }
    act(`claim-${idea.id}`, () => swapApi.claim(token, idea.id), 'It’s yours! Hidden from everyone else 🤫')
  }

  const remove = async (idea) => {
    const ok = await confirm({
      title: 'Remove this idea?',
      body: `“${idea.body}” disappears from the board for everyone.`,
      confirmLabel: 'Remove',
      tone: 'danger',
    })
    if (ok) act(`remove-${idea.id}`, () => swapApi.remove(token, idea.id), 'Idea removed')
  }

  const add = (body, link, secret) =>
    act('add', () => swapApi.addIdea(token, body, link, secret),
      secret ? 'Reserved! Only you can see it 🤫' : 'Added to the board ✨')

  return (
    <section className="ideas-page">
      <PageHeader
        kicker="One gift each, one big pile"
        title={<>The idea <Highlight>board</Highlight></>}
        subtitle="Add gifts anyone here would be happy to unwrap. When you pick one to buy, it disappears from the board, so nobody knows what’s in the pile."
        aside={<Chip icon="lock" tone="pine">Picks stay secret</Chip>}
      />

      <div className="ideas-page__grid">
        <NotebookPage
          className="idea-board"
          title="Ideas up for grabs"
          subtitle={state.ideas.length
            ? `${state.ideas.length} still free${state.claimed_count ? ` · ${state.claimed_count} already taken` : ''}`
            : state.claimed_count ? 'Every idea has been taken. Add a new one!' : 'Nothing here yet. Add the first idea!'}
        >
          <ul className="idea-board__list">
            <AnimatePresence initial={false}>
              {state.ideas.map((idea, i) => (
                <IdeaItem
                  key={idea.id}
                  idea={idea}
                  index={i}
                  busy={Boolean(busy)}
                  canRemove={idea.mine || me.is_admin}
                  onClaim={() => claim(idea)}
                  onHeart={() => act(`heart-${idea.id}`, () => swapApi.heart(token, idea.id, !idea.hearted))}
                  onRemove={() => remove(idea)}
                />
              ))}
            </AnimatePresence>
          </ul>
          <IdeaForm onAdd={add} busy={busy === 'add'} taken={state.ideas.map((idea) => idea.body)} />
        </NotebookPage>

        <MyGiftCard
          swap={state}
          total={total}
          budget={details.budget}
          busy={Boolean(busy)}
          onRelease={() => act('release', () => swapApi.release(token), 'Back on the board')}
          onToggleReady={() => act('ready', () => swapApi.setReady(token, !state.gift_ready),
            state.gift_ready ? null : 'Wrapped and ready! 🎁')}
        />
      </div>
    </section>
  )
}
