import GiftBox from '../doodles/GiftBox'
import HatOfNames from '../doodles/HatOfNames'
import LetterDoodle from '../doodles/LetterDoodle'

export const onboardingSlides = (first, names) => [
  {
    art: <GiftBox />,
    title: `Welcome to the crew, ${first}!`,
    body: 'You’re signed up. Your PIN is your key to this page, so keep it to yourself.',
  },
  {
    art: <LetterDoodle />,
    title: 'Pick a gift idea',
    body: 'Add ideas anyone would love, or claim one to buy. Claimed ideas vanish from the board, so the pile stays a surprise.',
  },
  {
    art: <HatOfNames names={names.length ? names : ['You']} />,
    title: 'Open or steal',
    body: 'On game night we take turns in a random order: unwrap a gift from the pile, or steal one that’s already open. A gift can be stolen 2 times.',
  },
]
