export function tabBadges({ swap }) {
  const state = swap?.state
  return {
    ideas: state && !state.my_idea && !state.gift_ready ? { title: 'You haven’t picked a gift yet' } : null,
  }
}
