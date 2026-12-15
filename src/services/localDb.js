import { DEMO_PASSWORD } from '../data/constants'
import { CATEGORIES } from '../data/constants'
import { buildSeedUsers } from '../data/seed'
import { hasActiveTrade } from '../utils/exchangeRules'
import { uid } from '../utils/ids'
import { hashPassword, verifyPassword } from '../utils/password'
import { KEYS, read, remove, write } from '../utils/storage'
import { firstError, isStrongPassword, isValidEmail, normalizeSkillName, validateNewAccount } from '../utils/validation'
import { createAvatar } from '../utils/avatars'
import { AppError } from './errors'

const SEED_VERSION = 4
let seedTask = null

function readUsers() {
  const users = read(KEYS.users, [])
  return Array.isArray(users) ? users : []
}

function writeUsers(users) {
  write(KEYS.users, users)
}

function readRequests() {
  const requests = read(KEYS.requests, [])
  return Array.isArray(requests) ? requests : []
}

function writeRequests(requests) {
  write(KEYS.requests, requests)
}

function readExchanges() {
  const exchanges = read(KEYS.exchanges, [])
  return Array.isArray(exchanges) ? exchanges : []
}

function writeExchanges(exchanges) {
  write(KEYS.exchanges, exchanges)
}

function readLessons() {
  const lessons = read(KEYS.lessons, [])
  return Array.isArray(lessons) ? lessons : []
}

function writeLessons(lessons) {
  write(KEYS.lessons, lessons)
}

function readMessages() {
  const messages = read(KEYS.messages, [])
  return Array.isArray(messages) ? messages : []
}

function writeMessages(messages) {
  write(KEYS.messages, messages)
}

function readReviews() {
  const reviews = read(KEYS.reviews, [])
  return Array.isArray(reviews) ? reviews : []
}

function writeReviews(reviews) {
  write(KEYS.reviews, reviews)
}

function reviewLine(body) {
  const text = String(body || '').replace(/\s+/g, ' ').trim()
  if (text.length < 8 || text.length > 140) throw new AppError('Write one line between 8 and 140 characters.')
  return text
}

function lessonSlots(exchange) {
  return [
    {
      teacherId: exchange.studentAId,
      learnerId: exchange.studentBId,
      skill: snapshot(exchange.studentATeaches),
    },
    {
      teacherId: exchange.studentBId,
      learnerId: exchange.studentAId,
      skill: snapshot(exchange.studentBTeaches),
    },
  ]
}

function ensureLessonPlans(exchanges = readExchanges()) {
  const lessons = readLessons()
  let changed = false
  exchanges.forEach((exchange) => {
    lessonSlots(exchange).forEach((slot) => {
      const exists = lessons.some((lesson) => lesson.exchangeId === exchange.id && lesson.teacherId === slot.teacherId)
      if (exists) return
      lessons.push({
        id: uid(),
        exchangeId: exchange.id,
        teacherId: slot.teacherId,
        learnerId: slot.learnerId,
        skill: slot.skill,
        mode: 'in_person',
        place: '',
        link: '',
        scheduledAt: null,
        updatedAt: null,
        updatedBy: null,
      })
      changed = true
    })
  })
  if (changed) writeLessons(lessons)
  return lessons
}

function requireParticipant(exchange, userId) {
  if (!exchange) throw new AppError('That exchange could not be found.')
  if (exchange.studentAId !== userId && exchange.studentBId !== userId) {
    throw new AppError('Only the two students in this exchange can open the lesson.')
  }
}

function isHttpUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function toPublic(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    university: user.university,
    department: user.department,
    avatarUrl: user.avatarUrl || '',
    bio: user.bio || '',
    createdAt: user.createdAt,
    offeredSkills: (user.offeredSkills || []).map((skill) => ({ ...skill })),
    desiredSkills: (user.desiredSkills || []).map((skill) => ({ ...skill })),
    notifications: {
      requests: user.notifications?.requests !== false,
      updates: user.notifications?.updates !== false,
    },
  }
}

function requireUser(users = readUsers()) {
  const session = read(KEYS.session, null)
  const user = users.find((item) => item.id === session?.userId)
  if (!user) throw new AppError('Please log in again.')
  return user
}

async function performSeed() {
  const existing = readUsers()
  const version = read(KEYS.seedVersion, 0)
  if (version === SEED_VERSION && existing.length > 0) return
  const passwordHash = await hashPassword(DEMO_PASSWORD)
  const seeded = buildSeedUsers(passwordHash)
  if (existing.length > 0) {
    const seededIds = new Set(seeded.map((user) => user.id))
    const extras = existing.filter((user) => !seededIds.has(user.id))
    writeUsers([...seeded, ...extras])
  } else {
    writeUsers(seeded)
    writeRequests([])
    writeExchanges([])
  }
  write(KEYS.seedVersion, SEED_VERSION)
}

export function ensureSeeded() {
  if (!seedTask) {
    seedTask = performSeed().finally(() => {
      seedTask = null
    })
  }
  return seedTask
}

export async function listStudents() {
  await ensureSeeded()
  return readUsers()
    .map(toPublic)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export async function getSession() {
  await ensureSeeded()
  const session = read(KEYS.session, null)
  if (!session?.userId) return null
  const user = readUsers().find((item) => item.id === session.userId)
  if (!user) {
    remove(KEYS.session)
    return null
  }
  return toPublic(user)
}

export async function signup(payload) {
  await ensureSeeded()
  const message = firstError(validateNewAccount(payload))
  if (message) throw new AppError(message)
  const email = payload.email.trim().toLowerCase()
  if (readUsers().some((user) => user.email === email)) {
    throw new AppError('An account with this email already exists.')
  }
  const passwordHash = await hashPassword(payload.password)
  const users = readUsers()
  if (users.some((user) => user.email === email)) {
    throw new AppError('An account with this email already exists.')
  }
  const fullName = payload.fullName.trim()
  const user = {
    id: uid(),
    fullName,
    email,
    university: payload.university.trim(),
    department: payload.department.trim(),
    bio: '',
    avatarUrl: createAvatar(fullName, users.length + 3),
    createdAt: new Date().toISOString(),
    offeredSkills: [],
    desiredSkills: [],
    notifications: { requests: true, updates: true },
    passwordHash,
  }
  users.push(user)
  writeUsers(users)
  write(KEYS.session, { userId: user.id })
  return toPublic(user)
}

export async function login(email, password) {
  await ensureSeeded()
  const normalized = String(email || '').trim().toLowerCase()
  if (!isValidEmail(normalized) || !password) throw new AppError('Enter your email and password.')
  const user = readUsers().find((item) => item.email === normalized)
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new AppError('Incorrect email or password.')
  }
  write(KEYS.session, { userId: user.id })
  return toPublic(user)
}

export async function logout() {
  remove(KEYS.session)
}

export async function requestPasswordReset(email) {
  await ensureSeeded()
  const normalized = String(email || '').trim().toLowerCase()
  if (!isValidEmail(normalized)) throw new AppError('Enter a valid email address.')
  const user = readUsers().find((item) => item.email === normalized)
  if (!user) throw new AppError('No account found with that email.')
  const code = String(Math.floor(100000 + Math.random() * 900000))
  const codes = read(KEYS.resetCodes, {})
  codes[normalized] = { code, expiresAt: Date.now() + 15 * 60 * 1000 }
  write(KEYS.resetCodes, codes)
  return { delivery: 'code', code }
}

export async function resetPassword({ email, code, password }) {
  await ensureSeeded()
  const normalized = String(email || '').trim().toLowerCase()
  const codes = read(KEYS.resetCodes, {})
  const record = codes[normalized]
  if (!record || record.expiresAt < Date.now() || record.code !== String(code || '').trim()) {
    throw new AppError('That reset code is invalid or expired.')
  }
  if (!isStrongPassword(password)) throw new AppError('Use at least 8 characters with a letter and a number.')
  const passwordHash = await hashPassword(password)
  const users = readUsers()
  const user = users.find((item) => item.email === normalized)
  if (!user) throw new AppError('No account found with that email.')
  user.passwordHash = passwordHash
  writeUsers(users)
  delete codes[normalized]
  write(KEYS.resetCodes, codes)
}

export async function updatePassword(currentPassword, nextPassword) {
  await ensureSeeded()
  if (!isStrongPassword(nextPassword)) {
    throw new AppError('Use at least 8 characters with a letter and a number.')
  }
  const existing = requireUser()
  if (!(await verifyPassword(currentPassword, existing.passwordHash))) {
    throw new AppError('Current password is incorrect.')
  }
  if (currentPassword === nextPassword) throw new AppError('Choose a different password.')
  const passwordHash = await hashPassword(nextPassword)
  const users = readUsers()
  const user = users.find((item) => item.id === existing.id)
  if (!user) throw new AppError('Please log in again.')
  user.passwordHash = passwordHash
  writeUsers(users)
}

export async function updateProfile(patch) {
  await ensureSeeded()
  const users = readUsers()
  const user = requireUser(users)

  if (patch.fullName !== undefined) {
    const fullName = patch.fullName.trim()
    if (fullName.length < 2 || fullName.length > 60) throw new AppError('Enter a name between 2 and 60 characters.')
    user.fullName = fullName
  }
  if (patch.university !== undefined) {
    const university = patch.university.trim()
    if (!university || university.length > 80) throw new AppError('Enter your university.')
    user.university = university
  }
  if (patch.department !== undefined) {
    const department = patch.department.trim()
    if (!department || department.length > 80) throw new AppError('Enter your department.')
    user.department = department
  }
  if (patch.bio !== undefined) {
    const bio = patch.bio.trim()
    if (bio.length > 280) throw new AppError('Bio must be 280 characters or fewer.')
    user.bio = bio
  }
  if (patch.avatarUrl !== undefined) {
    if (patch.avatarUrl && !String(patch.avatarUrl).startsWith('data:image/')) {
      throw new AppError('Upload a valid image.')
    }
    if (patch.avatarUrl && patch.avatarUrl.length > 600000) throw new AppError('That image is too large.')
    user.avatarUrl = patch.avatarUrl
  }
  if (patch.notifications) {
    user.notifications = {
      requests: user.notifications?.requests !== false,
      updates: user.notifications?.updates !== false,
      ...patch.notifications,
    }
  }

  writeUsers(users)
  return toPublic(user)
}

export async function addSkill(type, skill) {
  await ensureSeeded()
  if (type !== 'offered' && type !== 'desired') throw new AppError('Invalid skill type.')
  if (!CATEGORIES.includes(skill?.category)) throw new AppError('Choose a valid category.')
  const clean = String(skill?.name || '').trim().replace(/\s+/g, ' ')
  if (clean.length < 2 || clean.length > 40) throw new AppError('Skill name must be between 2 and 40 characters.')

  const users = readUsers()
  const user = requireUser(users)
  const targetKey = type === 'offered' ? 'offeredSkills' : 'desiredSkills'
  const otherKey = type === 'offered' ? 'desiredSkills' : 'offeredSkills'
  const normalized = normalizeSkillName(clean)
  if (user[targetKey].some((item) => normalizeSkillName(item.name) === normalized)) {
    throw new AppError('That skill is already on this list.')
  }
  if (user[otherKey].some((item) => normalizeSkillName(item.name) === normalized)) {
    throw new AppError('A skill cannot be both offered and wanted. Remove it from the other list first.')
  }
  user[targetKey].push({
    id: uid(),
    name: clean,
    category: skill.category,
    createdAt: new Date().toISOString(),
  })
  writeUsers(users)
  return toPublic(user)
}

export async function removeSkill(type, skillId) {
  await ensureSeeded()
  if (type !== 'offered' && type !== 'desired') throw new AppError('Invalid skill type.')
  const users = readUsers()
  const user = requireUser(users)
  const key = type === 'offered' ? 'offeredSkills' : 'desiredSkills'
  const next = user[key].filter((item) => item.id !== skillId)
  if (next.length === user[key].length) throw new AppError('That skill is no longer on your profile.')
  user[key] = next
  writeUsers(users)
  return toPublic(user)
}

function cloneRequest(request) {
  return {
    ...request,
    offeredSkill: { ...request.offeredSkill },
    requestedSkill: { ...request.requestedSkill },
  }
}

function cloneExchange(exchange) {
  return {
    ...exchange,
    studentATeaches: { ...exchange.studentATeaches },
    studentBTeaches: { ...exchange.studentBTeaches },
  }
}

export async function listRequests() {
  await ensureSeeded()
  return readRequests()
    .map(cloneRequest)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export async function listExchanges() {
  await ensureSeeded()
  return readExchanges()
    .map(cloneExchange)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

function snapshot(skill) {
  return { id: skill.id, name: skill.name, category: skill.category }
}

export async function sendRequest({ receiverId, offeredSkillName, requestedSkillName }) {
  await ensureSeeded()
  const users = readUsers()
  const sender = requireUser(users)
  if (sender.id === receiverId) throw new AppError('You cannot send a request to yourself.')
  const receiver = users.find((user) => user.id === receiverId)
  if (!receiver) throw new AppError('That student could not be found.')

  const offered = sender.offeredSkills.find(
    (skill) => normalizeSkillName(skill.name) === normalizeSkillName(offeredSkillName),
  )
  const requested = receiver.offeredSkills.find(
    (skill) => normalizeSkillName(skill.name) === normalizeSkillName(requestedSkillName),
  )
  if (!offered) throw new AppError('You can only teach a skill that is on your profile.')
  if (!requested) throw new AppError('That student does not offer this skill.')
  if (normalizeSkillName(offered.name) === normalizeSkillName(requested.name)) {
    throw new AppError('Choose two different skills.')
  }

  const requests = readRequests()
  const exchanges = readExchanges()
  if (
    hasActiveTrade({
      requests,
      exchanges,
      senderId: sender.id,
      receiverId,
      offeredName: offered.name,
      requestedName: requested.name,
    })
  ) {
    throw new AppError('You already have an active request for this skill trade.')
  }

  requests.unshift({
    id: uid(),
    senderId: sender.id,
    receiverId,
    offeredSkill: snapshot(offered),
    requestedSkill: snapshot(requested),
    status: 'pending',
    createdAt: new Date().toISOString(),
    respondedAt: null,
  })
  writeRequests(requests)
}

export async function respondToRequest(requestId, status) {
  await ensureSeeded()
  if (status !== 'accepted' && status !== 'rejected') throw new AppError('Invalid response.')
  const users = readUsers()
  const actor = requireUser(users)
  const requests = readRequests()
  const request = requests.find((item) => item.id === requestId)
  if (!request) throw new AppError('Request not found.')
  if (request.receiverId !== actor.id) throw new AppError('Only the recipient can respond to this request.')
  if (request.status !== 'pending') throw new AppError('This request has already been answered.')

  request.status = status
  request.respondedAt = new Date().toISOString()
  if (status === 'accepted') {
    const exchanges = readExchanges()
    exchanges.unshift({
      id: uid(),
      requestId: request.id,
      studentAId: request.senderId,
      studentBId: request.receiverId,
      studentATeaches: snapshot(request.offeredSkill),
      studentBTeaches: snapshot(request.requestedSkill),
      status: 'active',
      createdAt: request.respondedAt,
      completedAt: null,
    })
    writeExchanges(exchanges)
    ensureLessonPlans(exchanges)
  }
  writeRequests(requests)
}

export async function completeExchange(exchangeId) {
  await ensureSeeded()
  const actor = requireUser()
  const exchanges = readExchanges()
  const exchange = exchanges.find((item) => item.id === exchangeId)
  if (!exchange) throw new AppError('Exchange not found.')
  if (exchange.studentAId !== actor.id && exchange.studentBId !== actor.id) {
    throw new AppError('You are not part of this exchange.')
  }
  if (exchange.status !== 'active') throw new AppError('Only an accepted exchange can be completed.')
  exchange.status = 'completed'
  exchange.completedAt = new Date().toISOString()
  writeExchanges(exchanges)
}

export async function listLessons() {
  await ensureSeeded()
  return ensureLessonPlans()
    .map((lesson) => ({ ...lesson, skill: { ...lesson.skill } }))
    .sort((a, b) => String(a.teacherId).localeCompare(String(b.teacherId)))
}

export async function listMessages() {
  await ensureSeeded()
  return readMessages()
    .map((message) => ({ ...message }))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
}

export async function saveLessonPlan({ exchangeId, teacherId, mode, place, link, scheduledAt }) {
  await ensureSeeded()
  const actor = requireUser()
  const exchange = readExchanges().find((item) => item.id === exchangeId)
  requireParticipant(exchange, actor.id)
  if (exchange.status !== 'active') throw new AppError('This exchange is already complete.')
  if (mode !== 'in_person' && mode !== 'online') throw new AppError('Choose in person or online.')

  const cleanPlace = String(place || '').trim().replace(/\s+/g, ' ')
  const cleanLink = String(link || '').trim()
  if (cleanPlace.length > 120) throw new AppError('The meeting place must be 120 characters or fewer.')
  if (mode === 'in_person' && cleanPlace.length < 3) throw new AppError('Add a public meeting place.')
  if (mode === 'online' && !isHttpUrl(cleanLink)) throw new AppError('Add a call link that starts with https://')
  const when = new Date(scheduledAt)
  if (!scheduledAt || Number.isNaN(when.getTime())) throw new AppError('Choose a date and time.')

  const lessons = ensureLessonPlans()
  const lesson = lessons.find((item) => item.exchangeId === exchangeId && item.teacherId === teacherId)
  if (!lesson) throw new AppError('That lesson could not be found.')
  lesson.mode = mode
  lesson.place = mode === 'in_person' ? cleanPlace : ''
  lesson.link = mode === 'online' ? cleanLink : ''
  lesson.scheduledAt = when.toISOString()
  lesson.updatedAt = new Date().toISOString()
  lesson.updatedBy = actor.id
  writeLessons(lessons)
}

export async function sendLessonMessage({ exchangeId, body }) {
  await ensureSeeded()
  const actor = requireUser()
  const exchange = readExchanges().find((item) => item.id === exchangeId)
  requireParticipant(exchange, actor.id)
  if (exchange.status !== 'active') throw new AppError('This exchange is already complete.')
  const text = String(body || '').trim().replace(/\s+/g, ' ')
  if (text.length < 1 || text.length > 500) throw new AppError('Write a message of 500 characters or fewer.')
  const messages = readMessages()
  messages.push({
    id: uid(),
    exchangeId,
    senderId: actor.id,
    body: text,
    createdAt: new Date().toISOString(),
  })
  writeMessages(messages)
}

export async function listReviews() {
  await ensureSeeded()
  return readReviews()
    .map((review) => ({ ...review }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export async function leaveReview({ exchangeId, body }) {
  await ensureSeeded()
  const actor = requireUser()
  const exchange = readExchanges().find((item) => item.id === exchangeId)
  if (!exchange) throw new AppError('Exchange not found.')
  if (exchange.studentAId !== actor.id && exchange.studentBId !== actor.id) {
    throw new AppError('You are not part of this exchange.')
  }
  if (exchange.status !== 'completed') throw new AppError('Reviews open after the exchange is complete.')
  const text = reviewLine(body)
  const teachingAsA = exchange.studentAId === actor.id
  const subjectId = teachingAsA ? exchange.studentBId : exchange.studentAId
  const skill = teachingAsA ? exchange.studentBTeaches : exchange.studentATeaches
  const reviews = readReviews()
  const existing = reviews.find((review) => review.exchangeId === exchangeId && review.authorId === actor.id)
  const now = new Date().toISOString()
  if (existing) {
    existing.body = text
    existing.skillName = skill?.name || existing.skillName
    existing.updatedAt = now
  } else {
    reviews.unshift({
      id: uid(),
      exchangeId,
      authorId: actor.id,
      subjectId,
      skillName: skill?.name || '',
      body: text,
      createdAt: now,
      updatedAt: now,
    })
  }
  writeReviews(reviews)
}

export async function resetDemo() {
  const currentId = read(KEYS.session, null)?.userId || null
  remove(KEYS.users)
  remove(KEYS.requests)
  remove(KEYS.exchanges)
  remove(KEYS.lessons)
  remove(KEYS.messages)
  remove(KEYS.reviews)
  remove(KEYS.resetCodes)
  await ensureSeeded()
  const kept = Boolean(currentId && readUsers().some((user) => user.id === currentId))
  if (kept) write(KEYS.session, { userId: currentId })
  else remove(KEYS.session)
  return { sessionKept: kept }
}
