import { CATEGORIES } from '../data/constants'
import { supabase } from '../lib/supabase'
import { createAvatar } from '../utils/avatars'
import { hasActiveTrade } from '../utils/exchangeRules'
import { firstError, isStrongPassword, normalizeSkillName, validateNewAccount } from '../utils/validation'
import { AppError } from './errors'

function client() {
  if (!supabase) throw new AppError('Supabase is not configured.')
  return supabase
}

async function currentAuthUser() {
  const { data, error } = await client().auth.getUser()
  if (error || !data.user) throw new AppError('Please log in again.')
  return data.user
}

function prefsKey(id) {
  return `exchango:prefs:${id}`
}

function readPrefs(id) {
  try {
    return { requests: true, updates: true, ...JSON.parse(localStorage.getItem(prefsKey(id)) || '{}') }
  } catch {
    return { requests: true, updates: true }
  }
}

function writePrefs(id, prefs) {
  localStorage.setItem(prefsKey(id), JSON.stringify(prefs))
}

function embed(value) {
  if (Array.isArray(value)) return value[0] || null
  return value || null
}

function mapLink(link) {
  const skill = embed(link.skills)
  return {
    id: link.id,
    skillId: skill?.id,
    name: skill?.name || 'Skill',
    category: skill?.category || 'Other',
    createdAt: link.created_at,
  }
}

function mapProfile(profile, links) {
  const mine = links.filter((link) => link.student_id === profile.id)
  return {
    id: profile.id,
    fullName: profile.full_name || '',
    email: profile.email || '',
    university: profile.university || '',
    department: profile.department || '',
    avatarUrl: profile.avatar_url || '',
    bio: profile.bio || '',
    createdAt: profile.created_at,
    offeredSkills: mine.filter((link) => link.skill_type === 'offered').map(mapLink),
    desiredSkills: mine.filter((link) => link.skill_type === 'desired').map(mapLink),
    notifications: readPrefs(profile.id),
  }
}

async function fetchLinks() {
  const { data, error } = await client()
    .from('student_skills')
    .select('id, student_id, skill_type, created_at, skills (id, name, category)')
  if (error) throw new AppError(error.message)
  return data || []
}

export async function listStudents() {
  const { data, error } = await client().from('profiles').select('*').order('created_at', { ascending: false })
  if (error) throw new AppError(error.message)
  const links = await fetchLinks()
  return (data || []).map((profile) => mapProfile(profile, links))
}

export async function getSession() {
  const { data, error } = await client().auth.getSession()
  if (error) throw new AppError(error.message)
  if (!data.session?.user) return null
  const students = await listStudents()
  return students.find((student) => student.id === data.session.user.id) || null
}

export async function signup(payload) {
  const message = firstError(validateNewAccount(payload))
  if (message) throw new AppError(message)
  const email = payload.email.trim().toLowerCase()
  const fullName = payload.fullName.trim()
  const { data, error } = await client().auth.signUp({
    email,
    password: payload.password,
    options: {
      data: {
        full_name: fullName,
        university: payload.university.trim(),
        department: payload.department.trim(),
      },
    },
  })
  if (error) throw new AppError(error.message)
  if (!data.session) throw new AppError('Account created. Confirm your email, then log in.')
  const { error: profileError } = await client().from('profiles').upsert({
    id: data.user.id,
    full_name: fullName,
    email,
    university: payload.university.trim(),
    department: payload.department.trim(),
    bio: '',
    avatar_url: createAvatar(fullName),
  })
  if (profileError) throw new AppError(profileError.message)
  return getSession()
}

export async function login(email, password) {
  if (!String(email || '').trim() || !password) throw new AppError('Enter your email and password.')
  const { error } = await client().auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  })
  if (error) throw new AppError('Incorrect email or password.')
  const session = await getSession()
  if (!session) throw new AppError('Could not load your profile.')
  return session
}

export async function logout() {
  const { error } = await client().auth.signOut()
  if (error) throw new AppError(error.message)
}

export async function requestPasswordReset(email) {
  if (!String(email || '').trim()) throw new AppError('Enter your email address.')
  const { error } = await client().auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: `${window.location.origin}/login`,
  })
  if (error) throw new AppError(error.message)
  return { delivery: 'email' }
}

export async function resetPassword() {
  throw new AppError('Open the reset link in your email to choose a new password.')
}

export async function updatePassword(currentPassword, nextPassword) {
  if (!isStrongPassword(nextPassword)) throw new AppError('Use at least 8 characters with a letter and a number.')
  const user = await currentAuthUser()
  const { error: signInError } = await client().auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  })
  if (signInError) throw new AppError('Current password is incorrect.')
  const { error } = await client().auth.updateUser({ password: nextPassword })
  if (error) throw new AppError(error.message)
}

export async function updateProfile(patch) {
  const user = await currentAuthUser()
  const updates = {}
  if (patch.fullName !== undefined) {
    const fullName = patch.fullName.trim()
    if (fullName.length < 2 || fullName.length > 60) throw new AppError('Enter a name between 2 and 60 characters.')
    updates.full_name = fullName
  }
  if (patch.university !== undefined) {
    const university = patch.university.trim()
    if (!university || university.length > 80) throw new AppError('Enter your university.')
    updates.university = university
  }
  if (patch.department !== undefined) {
    const department = patch.department.trim()
    if (!department || department.length > 80) throw new AppError('Enter your department.')
    updates.department = department
  }
  if (patch.bio !== undefined) {
    const bio = patch.bio.trim()
    if (bio.length > 280) throw new AppError('Bio must be 280 characters or fewer.')
    updates.bio = bio
  }
  if (patch.avatarUrl !== undefined) {
    if (patch.avatarUrl && !String(patch.avatarUrl).startsWith('data:image/')) {
      throw new AppError('Upload a valid image.')
    }
    updates.avatar_url = patch.avatarUrl
  }
  if (Object.keys(updates).length) {
    const { error } = await client().from('profiles').update(updates).eq('id', user.id)
    if (error) throw new AppError(error.message)
  }
  if (patch.notifications) writePrefs(user.id, { ...readPrefs(user.id), ...patch.notifications })
  const students = await listStudents()
  return students.find((student) => student.id === user.id)
}

async function ensureSkill(name, category) {
  const clean = name.trim().replace(/\s+/g, ' ')
  const { data, error } = await client().from('skills').select('*').ilike('name', clean)
  if (error) throw new AppError(error.message)
  const found = (data || []).find((skill) => normalizeSkillName(skill.name) === normalizeSkillName(clean))
  if (found) return found
  const { data: created, error: insertError } = await client()
    .from('skills')
    .insert({ name: clean, category })
    .select()
    .single()
  if (insertError) throw new AppError(insertError.message)
  return created
}

export async function addSkill(type, skill) {
  if (type !== 'offered' && type !== 'desired') throw new AppError('Invalid skill type.')
  if (!CATEGORIES.includes(skill?.category)) throw new AppError('Choose a valid category.')
  const clean = String(skill?.name || '').trim().replace(/\s+/g, ' ')
  if (clean.length < 2 || clean.length > 40) throw new AppError('Skill name must be between 2 and 40 characters.')
  const user = await currentAuthUser()
  const students = await listStudents()
  const me = students.find((student) => student.id === user.id)
  if (!me) throw new AppError('Please log in again.')
  const target = type === 'offered' ? me.offeredSkills : me.desiredSkills
  const other = type === 'offered' ? me.desiredSkills : me.offeredSkills
  const normalized = normalizeSkillName(clean)
  if (target.some((item) => normalizeSkillName(item.name) === normalized)) {
    throw new AppError('That skill is already on this list.')
  }
  if (other.some((item) => normalizeSkillName(item.name) === normalized)) {
    throw new AppError('A skill cannot be both offered and wanted. Remove it from the other list first.')
  }
  const row = await ensureSkill(clean, skill.category)
  const { error } = await client().from('student_skills').insert({
    student_id: user.id,
    skill_id: row.id,
    skill_type: type,
  })
  if (error) throw new AppError(error.message)
  const next = await listStudents()
  return next.find((student) => student.id === user.id)
}

export async function removeSkill(type, skillId) {
  const user = await currentAuthUser()
  const { error } = await client()
    .from('student_skills')
    .delete()
    .eq('id', skillId)
    .eq('student_id', user.id)
    .eq('skill_type', type)
  if (error) throw new AppError(error.message)
  const students = await listStudents()
  return students.find((student) => student.id === user.id)
}

function mapRequest(row) {
  const offered = embed(row.offered)
  const requested = embed(row.requested)
  return {
    id: row.id,
    senderId: row.sender_id,
    receiverId: row.receiver_id,
    offeredSkill: { id: offered?.id, name: offered?.name || 'Skill', category: offered?.category || 'Other' },
    requestedSkill: {
      id: requested?.id,
      name: requested?.name || 'Skill',
      category: requested?.category || 'Other',
    },
    status: row.status,
    createdAt: row.created_at,
    respondedAt: null,
  }
}

function mapExchange(row) {
  const teachA = embed(row.teach_a)
  const teachB = embed(row.teach_b)
  return {
    id: row.id,
    requestId: row.request_id,
    studentAId: row.student_a_id,
    studentBId: row.student_b_id,
    studentATeaches: { id: teachA?.id, name: teachA?.name || 'Skill', category: teachA?.category || 'Other' },
    studentBTeaches: { id: teachB?.id, name: teachB?.name || 'Skill', category: teachB?.category || 'Other' },
    status: row.status,
    createdAt: row.created_at,
    completedAt: row.completed_at,
  }
}

const REQUEST_COLUMNS =
  'id, sender_id, receiver_id, status, created_at, offered:skills!offered_skill_id (id, name, category), requested:skills!requested_skill_id (id, name, category)'

const EXCHANGE_COLUMNS =
  'id, request_id, student_a_id, student_b_id, status, created_at, completed_at, teach_a:skills!student_a_teaches (id, name, category), teach_b:skills!student_b_teaches (id, name, category)'

export async function listRequests() {
  const { data, error } = await client()
    .from('exchange_requests')
    .select(REQUEST_COLUMNS)
    .order('created_at', { ascending: false })
  if (error) throw new AppError(error.message)
  return (data || []).map(mapRequest)
}

export async function listExchanges() {
  const { data, error } = await client().from('exchanges').select(EXCHANGE_COLUMNS).order('created_at', { ascending: false })
  if (error) throw new AppError(error.message)
  return (data || []).map(mapExchange)
}

export async function sendRequest({ receiverId, offeredSkillName, requestedSkillName }) {
  const user = await currentAuthUser()
  if (user.id === receiverId) throw new AppError('You cannot send a request to yourself.')
  const students = await listStudents()
  const me = students.find((student) => student.id === user.id)
  const receiver = students.find((student) => student.id === receiverId)
  if (!me || !receiver) throw new AppError('That student could not be found.')
  const offered = me.offeredSkills.find((skill) => normalizeSkillName(skill.name) === normalizeSkillName(offeredSkillName))
  const requested = receiver.offeredSkills.find(
    (skill) => normalizeSkillName(skill.name) === normalizeSkillName(requestedSkillName),
  )
  if (!offered) throw new AppError('You can only teach a skill that is on your profile.')
  if (!requested) throw new AppError('That student does not offer this skill.')
  if (normalizeSkillName(offered.name) === normalizeSkillName(requested.name)) {
    throw new AppError('Choose two different skills.')
  }
  const requests = await listRequests()
  const exchanges = await listExchanges()
  if (
    hasActiveTrade({
      requests,
      exchanges,
      senderId: user.id,
      receiverId,
      offeredName: offered.name,
      requestedName: requested.name,
    })
  ) {
    throw new AppError('You already have an active request for this skill trade.')
  }
  const offeredRow = await ensureSkill(offered.name, offered.category)
  const requestedRow = await ensureSkill(requested.name, requested.category)
  const { error } = await client().from('exchange_requests').insert({
    sender_id: user.id,
    receiver_id: receiverId,
    offered_skill_id: offeredRow.id,
    requested_skill_id: requestedRow.id,
    status: 'pending',
  })
  if (error) {
    if (error.code === '23505') throw new AppError('You already have an active request for this skill trade.')
    throw new AppError(error.message)
  }
}

export async function respondToRequest(requestId, status) {
  if (status !== 'accepted' && status !== 'rejected') throw new AppError('Invalid response.')
  const user = await currentAuthUser()
  const requests = await listRequests()
  const request = requests.find((item) => item.id === requestId)
  if (!request) throw new AppError('Request not found.')
  if (request.receiverId !== user.id) throw new AppError('Only the recipient can respond to this request.')
  if (request.status !== 'pending') throw new AppError('This request has already been answered.')

  if (status === 'accepted') {
    const { error: exchangeError } = await client().from('exchanges').insert({
      request_id: request.id,
      student_a_id: request.senderId,
      student_b_id: request.receiverId,
      student_a_teaches: request.offeredSkill.id,
      student_b_teaches: request.requestedSkill.id,
      status: 'active',
    })
    if (exchangeError) throw new AppError(exchangeError.message)
    const { data: created, error: createdError } = await client()
      .from('exchanges')
      .select('id')
      .eq('request_id', request.id)
      .single()
    if (createdError) throw new AppError(createdError.message)
    await ensureRemoteLessonPlans([
      {
        id: created.id,
        studentAId: request.senderId,
        studentBId: request.receiverId,
        studentATeaches: request.offeredSkill,
        studentBTeaches: request.requestedSkill,
      },
    ])
  }

  const { error } = await client().from('exchange_requests').update({ status }).eq('id', requestId).eq('receiver_id', user.id)
  if (error) throw new AppError(error.message)
}

export async function completeExchange(exchangeId) {
  const user = await currentAuthUser()
  const exchanges = await listExchanges()
  const exchange = exchanges.find((item) => item.id === exchangeId)
  if (!exchange) throw new AppError('Exchange not found.')
  if (exchange.studentAId !== user.id && exchange.studentBId !== user.id) {
    throw new AppError('You are not part of this exchange.')
  }
  if (exchange.status !== 'active') throw new AppError('Only an accepted exchange can be completed.')
  const { error } = await client()
    .from('exchanges')
    .update({ status: 'completed', completed_at: new Date().toISOString() })
    .eq('id', exchangeId)
  if (error) throw new AppError(error.message)
}

function reviewLine(body) {
  const text = String(body || '').replace(/\s+/g, ' ').trim()
  if (text.length < 8 || text.length > 140) throw new AppError('Write one line between 8 and 140 characters.')
  return text
}

function mapReview(row) {
  return {
    id: row.id,
    exchangeId: row.exchange_id,
    authorId: row.author_id,
    subjectId: row.subject_id,
    skillName: row.skill_name || '',
    body: row.body,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function listReviews() {
  const { data, error } = await client().from('exchange_reviews').select('*').order('created_at', { ascending: false })
  if (error) throw new AppError(error.message)
  return (data || []).map(mapReview)
}

export async function leaveReview({ exchangeId, body }) {
  const user = await currentAuthUser()
  const exchanges = await listExchanges()
  const exchange = exchanges.find((item) => item.id === exchangeId)
  if (!exchange) throw new AppError('Exchange not found.')
  if (exchange.studentAId !== user.id && exchange.studentBId !== user.id) {
    throw new AppError('You are not part of this exchange.')
  }
  if (exchange.status !== 'completed') throw new AppError('Reviews open after the exchange is complete.')
  const text = reviewLine(body)
  const teachingAsA = exchange.studentAId === user.id
  const subjectId = teachingAsA ? exchange.studentBId : exchange.studentAId
  const skill = teachingAsA ? exchange.studentBTeaches : exchange.studentATeaches
  const { error } = await client()
    .from('exchange_reviews')
    .upsert(
      {
        exchange_id: exchangeId,
        author_id: user.id,
        subject_id: subjectId,
        skill_name: skill?.name || '',
        body: text,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'exchange_id,author_id' },
    )
  if (error) throw new AppError(error.message)
}

function isHttpUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function mapLesson(row) {
  return {
    id: row.id,
    exchangeId: row.exchange_id,
    teacherId: row.teacher_id,
    learnerId: row.learner_id,
    skill: { name: row.skill_name, category: row.skill_category },
    mode: row.mode,
    place: row.place || '',
    link: row.meeting_link || '',
    scheduledAt: row.scheduled_at,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  }
}

function mapMessage(row) {
  return {
    id: row.id,
    exchangeId: row.exchange_id,
    senderId: row.sender_id,
    body: row.body,
    createdAt: row.created_at,
  }
}

async function ensureRemoteLessonPlans(exchanges) {
  if (!exchanges.length) return
  const rows = exchanges.flatMap((exchange) => [
    {
      exchange_id: exchange.id,
      teacher_id: exchange.studentAId,
      learner_id: exchange.studentBId,
      skill_name: exchange.studentATeaches.name,
      skill_category: exchange.studentATeaches.category,
    },
    {
      exchange_id: exchange.id,
      teacher_id: exchange.studentBId,
      learner_id: exchange.studentAId,
      skill_name: exchange.studentBTeaches.name,
      skill_category: exchange.studentBTeaches.category,
    },
  ])
  const { error } = await client().from('lesson_plans').upsert(rows, {
    onConflict: 'exchange_id,teacher_id',
    ignoreDuplicates: true,
  })
  if (error && error.code !== '23505') throw new AppError(error.message)
}

export async function listLessons() {
  const exchanges = await listExchanges()
  await ensureRemoteLessonPlans(exchanges)
  const { data, error } = await client().from('lesson_plans').select('*')
  if (error) throw new AppError(error.message)
  return (data || []).map(mapLesson)
}

export async function listMessages() {
  const { data, error } = await client().from('lesson_messages').select('*').order('created_at', { ascending: true })
  if (error) throw new AppError(error.message)
  return (data || []).map(mapMessage)
}

export async function saveLessonPlan({ exchangeId, teacherId, mode, place, link, scheduledAt }) {
  const user = await currentAuthUser()
  const exchanges = await listExchanges()
  const exchange = exchanges.find((item) => item.id === exchangeId)
  if (!exchange) throw new AppError('That exchange could not be found.')
  if (exchange.studentAId !== user.id && exchange.studentBId !== user.id) {
    throw new AppError('Only the two students in this exchange can open the lesson.')
  }
  if (exchange.status !== 'active') throw new AppError('This exchange is already complete.')
  if (mode !== 'in_person' && mode !== 'online') throw new AppError('Choose in person or online.')
  const cleanPlace = String(place || '').trim().replace(/\s+/g, ' ')
  const cleanLink = String(link || '').trim()
  if (cleanPlace.length > 120) throw new AppError('The meeting place must be 120 characters or fewer.')
  if (mode === 'in_person' && cleanPlace.length < 3) throw new AppError('Add a public meeting place.')
  if (mode === 'online' && !isHttpUrl(cleanLink)) throw new AppError('Add a call link that starts with https://')
  const when = new Date(scheduledAt)
  if (!scheduledAt || Number.isNaN(when.getTime())) throw new AppError('Choose a date and time.')
  const { error } = await client()
    .from('lesson_plans')
    .update({
      mode,
      place: mode === 'in_person' ? cleanPlace : '',
      meeting_link: mode === 'online' ? cleanLink : '',
      scheduled_at: when.toISOString(),
      updated_at: new Date().toISOString(),
      updated_by: user.id,
    })
    .eq('exchange_id', exchangeId)
    .eq('teacher_id', teacherId)
  if (error) throw new AppError(error.message)
}

export async function sendLessonMessage({ exchangeId, body }) {
  const user = await currentAuthUser()
  const exchanges = await listExchanges()
  const exchange = exchanges.find((item) => item.id === exchangeId)
  if (!exchange) throw new AppError('That exchange could not be found.')
  if (exchange.studentAId !== user.id && exchange.studentBId !== user.id) {
    throw new AppError('Only the two students in this exchange can open the lesson.')
  }
  if (exchange.status !== 'active') throw new AppError('This exchange is already complete.')
  const text = String(body || '').trim().replace(/\s+/g, ' ')
  if (text.length < 1 || text.length > 500) throw new AppError('Write a message of 500 characters or fewer.')
  const { error } = await client().from('lesson_messages').insert({
    exchange_id: exchangeId,
    sender_id: user.id,
    body: text,
  })
  if (error) throw new AppError(error.message)
}

export async function resetDemo() {
  throw new AppError('Demo reset is available in local mode. Manage Supabase data from the SQL editor.')
}
