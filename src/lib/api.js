import { supabase } from './supabase'
import { SantaError, toSantaError } from './errors'
import { loadAccessCode } from './storage'

async function call(fn, args) {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) throw toSantaError(error)
  return data
}

export const api = {
  roster: (slug, code = loadAccessCode()) => call('santa_roster', { p_slug: slug, p_code: code || null }),

  async login(memberId, pin, code = loadAccessCode()) {
    const result = await call('santa_login', { p_member_id: memberId, p_pin: pin, p_code: code || null })
    if (!result.ok) {
      throw new SantaError(result.error, { attemptsLeft: result.attempts_left, retryIn: result.retry_in })
    }
    return result
  },

  logout: (token) => call('santa_logout', { p_token: token }),
  me: (token) => call('santa_me', { p_token: token }),

  addWish: (token, body, link) =>
    call('santa_add_wish', { p_token: token, p_body: body, p_link: link || null }),

  removeWish: (token, wishId) =>
    call('santa_remove_wish', { p_token: token, p_wish_id: wishId }),
}

// Gift swap: the shared idea board and the "my gift is wrapped" check-in.
export const swapApi = {
  state: (token) => call('santa_swap_state', { p_token: token }),
  addIdea: (token, body, link, claim) =>
    call('santa_add_idea', { p_token: token, p_body: body, p_link: link || null, p_claim: Boolean(claim) }),
  claim: (token, ideaId) => call('santa_claim_idea', { p_token: token, p_idea_id: ideaId }),
  release: (token) => call('santa_release_idea', { p_token: token }),
  remove: (token, ideaId) => call('santa_remove_idea', { p_token: token, p_idea_id: ideaId }),
  heart: (token, ideaId, on) => call('santa_heart_idea', { p_token: token, p_idea_id: ideaId, p_on: on }),
  setReady: (token, ready) => call('santa_set_gift_ready', { p_token: token, p_ready: ready }),
}

// Game night: everyone can watch, only the head elf makes moves.
export const gameApi = {
  state: (token) => call('santa_game_state', { p_token: token }),
  start: (token, players) => call('santa_admin_game_start', { p_token: token, p_players: players }),
  open: (token, version, label) => call('santa_admin_game_open', { p_token: token, p_version: version, p_label: label || null }),
  steal: (token, version, giftId) => call('santa_admin_game_steal', { p_token: token, p_version: version, p_gift_id: giftId }),
  undo: (token) => call('santa_admin_game_undo', { p_token: token }),
  reset: (token) => call('santa_admin_game_reset', { p_token: token }),
}

export const adminApi = {
  saveEvent: (token, { title, budget, exchangeDate }) =>
    call('santa_admin_save_event', {
      p_token: token,
      p_title: title,
      p_budget: budget,
      p_exchange_date: exchangeDate || null,
    }),

  setAccessCode: (token, code) => call('santa_admin_set_access_code', { p_token: token, p_code: code }),

  addMember: (token, name, avatarUrl) =>
    call('santa_admin_add_member', { p_token: token, p_name: name, p_avatar_url: avatarUrl || null }),

  removeMember: (token, memberId) =>
    call('santa_admin_remove_member', { p_token: token, p_member_id: memberId }),

  resetPin: (token, memberId) =>
    call('santa_admin_reset_pin', { p_token: token, p_member_id: memberId }),

  draw: (token) => call('santa_admin_draw', { p_token: token }),
  undoDraw: (token) => call('santa_admin_undo_draw', { p_token: token }),

  addExclusion: (token, a, b) =>
    call('santa_admin_add_exclusion', { p_token: token, p_member_a: a, p_member_b: b }),

  removeExclusion: (token, a, b) =>
    call('santa_admin_remove_exclusion', { p_token: token, p_member_a: a, p_member_b: b }),
}
