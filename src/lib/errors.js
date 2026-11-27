const MESSAGES = {
  session_expired: 'Your session melted like a snowman. Pick yourself again.',
  not_admin: 'Only the head elf can do that.',
  event_not_found: "Can't find this year's Secret Santa. Has supabase/02_seed.sql been run in Supabase?",
  not_set_up: "The workshop isn't built yet. Run supabase/01_schema.sql in Supabase first.",
  not_enough_players: 'Need at least 3 people with a PIN before drawing names.',
  already_drawn: 'Names are already drawn. Undo the draw first.',
  in_draw: "They're already in the draw. Undo the draw before removing them.",
  cannot_remove_self: "You can't remove yourself, head elf.",
  name_taken: 'Someone with that name is already on the list.',
  invalid_name: 'Names need at least one letter.',
  invalid_wish: 'Wishes need some words (200 characters max).',
  too_many_wishes: 'Ten wishes max. The sleigh has a weight limit!',
  invalid_pin: 'PINs are exactly 4 digits.',
  unknown_member: "That person isn't on the list anymore.",
  wrong_pin: 'Wrong PIN.',
  locked: 'Too many tries.',
  code_required: 'Enter the group code to come in.',
  bad_access_code: 'That’s not the magic word. Check the code with your head elf.',
  invalid_code: 'Group codes need 4 to 40 characters.',
  invalid_idea: 'Ideas need some words (120 characters max).',
  too_many_ideas: 'That’s 15 ideas from you already. Remove one to add another.',
  idea_taken: 'Someone just grabbed that one! Pick another idea.',
  idea_gone: 'That idea isn’t on the board anymore.',
  no_game: 'There’s no game running. Shuffle the turn order first.',
  game_over: 'The game is already over! Every gift is open.',
  game_changed: 'The game moved on in the meantime. Here’s the latest state.',
  no_such_gift: 'That gift isn’t on the table.',
  own_gift: 'You can’t steal a gift you’re already holding.',
  gift_locked: 'That gift has been stolen twice already. It’s locked! 🔒',
  no_steal_back: 'No instant revenge! You can’t steal back the gift that was just taken from you.',
  nothing_to_undo: 'Nothing to undo yet.',
  not_your_idea: 'Only the person who added an idea (or the head elf) can remove it.',
  no_valid_draw: 'No draw works with these keep-apart pairs. Remove a pair and try again.',
  invalid_exclusion: 'Pick two different people to keep apart.',
}

export class SantaError extends Error {
  constructor(code, details = {}) {
    super(MESSAGES[code] || 'Something went wrong in the workshop. Try again!')
    this.code = code
    this.details = details
  }
}

export function toSantaError(error) {
  if (error instanceof SantaError) return error
  if (error?.code === 'PGRST202') return new SantaError('not_set_up')
  if (error?.message && !MESSAGES[error.message]) {
    const unknown = new SantaError(error.message)
    unknown.code = [error.code, error.message].filter(Boolean).join(': ')
    return unknown
  }
  return new SantaError(error?.message)
}
