// The same line shows on every phone: it's picked from the game's version number, not at random.
const PEP_TALKS = [
  'Choose wisely…',
  'The pile is watching 👀',
  'Open or steal? No pressure.',
  'Somebody looks nervous…',
  'Feeling lucky?',
  'Be bold. Be sneaky.',
  'Trust your gut. Or your greed.',
  'The elves are holding their breath.',
]

const ROBBED = [
  'got robbed! 😱',
  'just lost their gift! 💔',
  'has been swiped! 🦹',
  'is empty-handed! 😬',
]

const OPEN_CHEERS = ['Ta-daa!', 'Ooooh!', 'Look at that!', 'Nice one!', 'Unwrapped!']
const STEAL_CHEERS = ['STOLEN!', 'SWIPED!', 'YOINK!', 'NABBED!']

const pick = (list, n) => list[Math.abs(n) % list.length]

export const pepTalk = (version) => pick(PEP_TALKS, version)
export const robbedLine = (version) => pick(ROBBED, version)
export const openCheer = (id) => pick(OPEN_CHEERS, id)
export const stealCheer = (id) => pick(STEAL_CHEERS, id)
