function nameOf(students, id) {
  return students.find((student) => student.id === id)?.fullName || 'a student'
}

export function deriveActivities(userId, { students = [], requests = [], exchanges = [] }) {
  if (!userId) return []
  const me = students.find((student) => student.id === userId)
  const items = []

  if (me) {
    items.push({
      id: `join-${me.id}`,
      type: 'join',
      createdAt: me.createdAt,
      message: 'You joined Exchango.',
    })
    ;(me.offeredSkills || []).forEach((skill) => {
      items.push({
        id: `teach-${skill.id}`,
        type: 'skill',
        createdAt: skill.createdAt || me.createdAt,
        message: `You listed ${skill.name} as a skill you can teach.`,
      })
    })
    ;(me.desiredSkills || []).forEach((skill) => {
      items.push({
        id: `learn-${skill.id}`,
        type: 'skill',
        createdAt: skill.createdAt || me.createdAt,
        message: `You listed ${skill.name} as a skill you want to learn.`,
      })
    })
  }

  requests.forEach((request) => {
    const involved = request.senderId === userId || request.receiverId === userId
    if (!involved) return
    const otherId = request.senderId === userId ? request.receiverId : request.senderId
    const other = nameOf(students, otherId)
    if (request.senderId === userId) {
      items.push({
        id: `sent-${request.id}`,
        type: 'request',
        createdAt: request.createdAt,
        message: `You asked ${other} to trade ${request.offeredSkill.name} for ${request.requestedSkill.name}.`,
      })
    } else {
      items.push({
        id: `received-${request.id}`,
        type: 'request',
        createdAt: request.createdAt,
        message: `${other} offered ${request.offeredSkill.name} and asked to learn ${request.requestedSkill.name}.`,
      })
    }
    if (request.status === 'rejected') {
      items.push({
        id: `rejected-${request.id}`,
        type: 'rejected',
        createdAt: request.respondedAt || request.createdAt,
        message:
          request.receiverId === userId
            ? `You declined an exchange request from ${other}.`
            : `${other} declined your exchange request.`,
      })
    }
  })

  exchanges.forEach((exchange) => {
    const involved = exchange.studentAId === userId || exchange.studentBId === userId
    if (!involved) return
    const otherId = exchange.studentAId === userId ? exchange.studentBId : exchange.studentAId
    const other = nameOf(students, otherId)
    items.push({
      id: `accepted-${exchange.id}`,
      type: 'accepted',
      createdAt: exchange.createdAt,
      message: `You and ${other} started an exchange.`,
    })
    if (exchange.status === 'completed') {
      items.push({
        id: `completed-${exchange.id}`,
        type: 'completed',
        createdAt: exchange.completedAt || exchange.createdAt,
        message: `You completed an exchange with ${other}.`,
      })
    }
  })

  return items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8)
}
