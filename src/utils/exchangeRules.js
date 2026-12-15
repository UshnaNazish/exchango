import { normalizeSkillName } from './validation.js'

function sameDirection(request, senderId, receiverId, offeredName, requestedName) {
  return (
    request.senderId === senderId &&
    request.receiverId === receiverId &&
    normalizeSkillName(request.offeredSkill?.name) === normalizeSkillName(offeredName) &&
    normalizeSkillName(request.requestedSkill?.name) === normalizeSkillName(requestedName)
  )
}

function reverseDirection(request, senderId, receiverId, offeredName, requestedName) {
  return (
    request.senderId === receiverId &&
    request.receiverId === senderId &&
    normalizeSkillName(request.offeredSkill?.name) === normalizeSkillName(requestedName) &&
    normalizeSkillName(request.requestedSkill?.name) === normalizeSkillName(offeredName)
  )
}

export function isSameTrade(request, senderId, receiverId, offeredName, requestedName) {
  return (
    sameDirection(request, senderId, receiverId, offeredName, requestedName) ||
    reverseDirection(request, senderId, receiverId, offeredName, requestedName)
  )
}

export function hasActiveTrade({ requests, exchanges, senderId, receiverId, offeredName, requestedName }) {
  return (requests || []).some((request) => {
    if (!isSameTrade(request, senderId, receiverId, offeredName, requestedName)) return false
    if (request.status === 'pending') return true
    if (request.status !== 'accepted') return false
    const exchange = (exchanges || []).find((item) => item.requestId === request.id)
    return !exchange || exchange.status !== 'completed'
  })
}

export function requestPerspective(request, userId, students) {
  const outgoing = request.senderId === userId
  const partnerId = outgoing ? request.receiverId : request.senderId
  return {
    outgoing,
    partner: (students || []).find((student) => student.id === partnerId) || null,
    teach: outgoing ? request.offeredSkill : request.requestedSkill,
    learn: outgoing ? request.requestedSkill : request.offeredSkill,
  }
}

export function exchangePerspective(exchange, userId, students) {
  const teachingAsA = exchange.studentAId === userId
  const partnerId = teachingAsA ? exchange.studentBId : exchange.studentAId
  return {
    partner: (students || []).find((student) => student.id === partnerId) || null,
    teach: teachingAsA ? exchange.studentATeaches : exchange.studentBTeaches,
    learn: teachingAsA ? exchange.studentBTeaches : exchange.studentATeaches,
  }
}
