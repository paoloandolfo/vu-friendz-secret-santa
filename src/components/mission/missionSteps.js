import { formatSwapDate } from '../../lib/dates'

export function missionSteps({ details, swap }) {
  const mine = swap?.my_idea
  const ready = Boolean(swap?.gift_ready)
  const picked = Boolean(mine) || ready

  return [
    { id: 'pin', label: 'Pick your secret PIN', detail: 'You’re on the list', done: true },
    {
      id: 'pick',
      label: 'Pick a gift idea',
      detail: mine ? `You’re bringing: ${mine.body}` : ready ? 'Sorted your own way' : 'Claim one from the board, or add your own',
      done: picked,
      action: { tab: 'ideas', label: picked ? 'Board' : 'Pick' },
    },
    {
      id: 'wrap',
      label: 'Buy it and wrap it',
      detail: `Around ${details.budget}, no name tag`,
      done: ready,
      action: ready ? null : { tab: 'ideas', label: 'Done?' },
    },
    {
      id: 'night',
      label: 'Game night',
      detail: `${formatSwapDate(details.exchange_date)} · bring your gift`,
      done: false,
      action: { tab: 'game', label: 'Game' },
    },
  ]
}
