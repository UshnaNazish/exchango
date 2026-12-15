import { SEED_PROFILES } from '../src/data/seed.js'
import { hasActiveTrade } from '../src/utils/exchangeRules.js'
import { EMPTY_FILTERS, filterStudents } from '../src/utils/filters.js'
import { findReciprocalMatches, getReciprocalMatch } from '../src/utils/matchingAlgorithm.js'

const failures = []

function assert(condition, message) {
  if (condition) {
    console.log(`OK  ${message}`)
    return
  }
  failures.push(message)
  console.error(`FAIL  ${message}`)
}

const byEmail = Object.fromEntries(SEED_PROFILES.map((student) => [student.email, student]))
const ushna = byEmail['ushna@exchango.dev']
const ali = byEmail['ali@exchango.dev']
const sara = byEmail['sara@exchango.dev']
const faras = byEmail['faras@exchango.dev']
const hania = byEmail['hania@exchango.dev']
const ayesha = byEmail['ayesha@exchango.dev']
const omar = byEmail['omar@exchango.dev']

const ushnaAli = getReciprocalMatch(ushna, ali)
assert(ushnaAli?.percentage === 100, 'Ushna and Ali are a 100% reciprocal match')
assert(ushnaAli?.youTeach.some((skill) => skill.name === 'Graphic Designing'), 'Ushna teaches Graphic Designing')
assert(ushnaAli?.youLearn.some((skill) => skill.name === 'Python Programming'), 'Ushna learns Python Programming')

const aliUshna = getReciprocalMatch(ali, ushna)
assert(aliUshna?.youTeach.some((skill) => skill.name === 'Python Programming'), 'Ali teaches Python Programming')
assert(aliUshna?.youLearn.some((skill) => skill.name === 'Graphic Designing'), 'Ali learns Graphic Designing')

const ushnaMatches = findReciprocalMatches(ushna, SEED_PROFILES)
assert(ushnaMatches[0]?.student.email === 'ali@exchango.dev', 'Ali is Ushna’s strongest match')
assert(ushnaMatches.some((match) => match.student.email === 'ayesha@exchango.dev' && match.percentage === 75), 'Ayesha is a 75% match for Ushna')
assert(!ushnaMatches.some((match) => match.student.email === 'sara@exchango.dev'), 'Sara is not a match for Ushna')

assert(getReciprocalMatch(sara, ayesha) === null, 'Sara and Ayesha are one-sided and not reciprocal')
assert(getReciprocalMatch(faras, hania) === null, 'Faras and Hania are one-sided and not reciprocal')
assert(getReciprocalMatch(ushna, ushna) === null, 'A student is not a match for themselves')

const saraFaras = getReciprocalMatch(sara, faras)
assert(saraFaras?.youTeach.some((skill) => skill.name === 'Web Development'), 'Sara teaches Web Development to Faras')
assert(saraFaras?.youLearn.some((skill) => skill.name === 'Video Editing'), 'Sara learns Video Editing from Faras')
assert(!saraFaras?.youTeach.some((skill) => skill.name === 'UI/UX Design'), 'Unwanted skills are excluded from the trade')

const haniaOmar = getReciprocalMatch(hania, omar)
assert(haniaOmar?.youTeach.length === 2, 'Hania can teach Omar two skills')
assert(haniaOmar?.youLearn.some((skill) => skill.name === 'Business Strategy'), 'Hania learns Business Strategy from Omar')
assert(!haniaOmar?.youLearn.some((skill) => skill.name === 'Public Speaking'), 'Public Speaking is not part of the trade')

const casedA = {
  id: 'case-a',
  offeredSkills: [{ name: 'Graphic Designing', category: 'Graphic Design' }],
  desiredSkills: [{ name: 'python programming', category: 'Programming' }],
}
const casedB = {
  id: 'case-b',
  offeredSkills: [{ name: 'PYTHON PROGRAMMING', category: 'Programming' }],
  desiredSkills: [{ name: '  graphic   designing ', category: 'Graphic Design' }],
}
assert(getReciprocalMatch(casedA, casedB)?.percentage === 100, 'Skill comparison is case-insensitive and trims space')

const pairs = []
for (let i = 0; i < SEED_PROFILES.length; i += 1) {
  for (let j = i + 1; j < SEED_PROFILES.length; j += 1) {
    if (getReciprocalMatch(SEED_PROFILES[i], SEED_PROFILES[j])) {
      pairs.push([SEED_PROFILES[i].email, SEED_PROFILES[j].email].sort().join('|'))
    }
  }
}
const expected = [
  'ayesha@exchango.dev|ushna@exchango.dev',
  'faras@exchango.dev|sara@exchango.dev',
  'ali@exchango.dev|ushna@exchango.dev',
  'hania@exchango.dev|omar@exchango.dev',
  'hania@exchango.dev|zain@exchango.dev',
].sort()
assert(JSON.stringify(pairs.sort()) === JSON.stringify(expected), 'Seed data has exactly five reciprocal pairs')

const pending = {
  id: 'req-1',
  senderId: ushna.id,
  receiverId: ali.id,
  offeredSkill: { name: 'Graphic Designing' },
  requestedSkill: { name: 'Python Programming' },
  status: 'pending',
}
assert(
  hasActiveTrade({
    requests: [pending],
    exchanges: [],
    senderId: ali.id,
    receiverId: ushna.id,
    offeredName: 'python programming',
    requestedName: 'Graphic Designing',
  }),
  'The reverse of an active trade is blocked',
)
assert(
  !hasActiveTrade({
    requests: [{ ...pending, status: 'rejected' }],
    exchanges: [],
    senderId: ushna.id,
    receiverId: ali.id,
    offeredName: 'Graphic Designing',
    requestedName: 'Python Programming',
  }),
  'A rejected request does not block a new one',
)
assert(
  !hasActiveTrade({
    requests: [{ ...pending, status: 'accepted' }],
    exchanges: [{ requestId: 'req-1', status: 'completed' }],
    senderId: ushna.id,
    receiverId: ali.id,
    offeredName: 'Graphic Designing',
    requestedName: 'Python Programming',
  }),
  'A completed exchange does not block a new request',
)

const offeredGraphic = filterStudents(SEED_PROFILES, { ...EMPTY_FILTERS, offered: 'Graphic Designing' })
assert(offeredGraphic.length === 1 && offeredGraphic[0].email === 'ushna@exchango.dev', 'Offered-skill filter finds Ushna')

const wantsGraphic = filterStudents(SEED_PROFILES, { ...EMPTY_FILTERS, desired: 'Graphic Designing' })
assert(
  wantsGraphic.map((student) => student.email).sort().join(',') === 'ali@exchango.dev,ayesha@exchango.dev',
  'Desired-skill filter finds Ali and Ayesha',
)

const programmingOffered = filterStudents(SEED_PROFILES, {
  ...EMPTY_FILTERS,
  category: 'Programming',
  scope: 'offered',
})
assert(
  programmingOffered.every((student) => student.offeredSkills.some((skill) => skill.category === 'Programming')),
  'Category scope can require an offered skill',
)
assert(!programmingOffered.some((student) => student.email === 'ushna@exchango.dev'), 'Ushna does not offer Programming')

const pythonSearch = filterStudents(SEED_PROFILES, { ...EMPTY_FILTERS, query: 'PYTHON' })
assert(pythonSearch.length === 3, 'Search matches skill names regardless of case')

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed.`)
  process.exit(1)
}

console.log(`\nAll ${pairs.length} pair checks and filter checks passed.`)
