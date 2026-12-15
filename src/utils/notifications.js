function studentName(students, id) {
  return students.find((student) => student.id === id)?.fullName || 'A student'
}

function involves(exchange, userId) {
  return exchange.studentAId === userId || exchange.studentBId === userId
}

export function buildNotifications({ me, students, requests, messages, lessons, exchanges, seen }) {
  if (!me) return []
  const showRequests = me.notifications?.requests !== false
  const showUpdates = me.notifications?.updates !== false
  const items = []

  if (showRequests) {
    requests.forEach((request) => {
      if (request.receiverId !== me.id || request.status !== 'pending') return
      if (seen.requests?.[request.id] === 'pending') return
      items.push({
        id: `request:${request.id}:pending`,
        group: 'requests',
        href: '/requests',
        title: `${studentName(students, request.senderId)} sent a request`,
        body: `They can teach ${request.offeredSkill.name}. You would teach ${request.requestedSkill.name}.`,
        createdAt: request.createdAt,
        patch: { requests: { [request.id]: 'pending' } },
      })
    })
  }

  if (showUpdates) {
    requests.forEach((request) => {
      if (request.senderId !== me.id) return
      if (request.status !== 'accepted' && request.status !== 'rejected') return
      if (seen.requests?.[request.id] === request.status) return
      const partner = studentName(students, request.receiverId)
      items.push({
        id: `request:${request.id}:${request.status}`,
        group: 'requests',
        href: request.status === 'accepted' ? '/lessons' : '/requests',
        title: request.status === 'accepted' ? `${partner} accepted your request` : `${partner} declined your request`,
        body: `You teach ${request.offeredSkill.name}. You learn ${request.requestedSkill.name}.`,
        createdAt: request.respondedAt || request.createdAt,
        patch: { requests: { [request.id]: request.status } },
      })
    })

    lessons.forEach((lesson) => {
      if (!lesson.updatedAt || !lesson.updatedBy || lesson.updatedBy === me.id) return
      const exchange = exchanges.find((item) => item.id === lesson.exchangeId)
      if (!exchange || !involves(exchange, me.id)) return
      if (seen.lessons?.[lesson.id] === lesson.updatedAt) return
      items.push({
        id: `lesson:${lesson.id}:${lesson.updatedAt}`,
        group: 'lessons',
        href: `/lessons/${lesson.exchangeId}`,
        title: `${studentName(students, lesson.updatedBy)} planned a lesson`,
        body: `${lesson.skill?.name || 'A skill'} · ${lesson.mode === 'online' ? 'Online' : 'In person'}`,
        createdAt: lesson.updatedAt,
        patch: { lessons: { [lesson.id]: lesson.updatedAt } },
      })
    })

    exchanges.forEach((exchange) => {
      if (exchange.status !== 'completed' || !involves(exchange, me.id)) return
      if (seen.exchanges?.[exchange.id] === 'completed') return
      const partnerId = exchange.studentAId === me.id ? exchange.studentBId : exchange.studentAId
      items.push({
        id: `exchange:${exchange.id}:completed`,
        group: 'exchanges',
        href: '/exchanges',
        title: `Exchange with ${studentName(students, partnerId)} is complete`,
        body: 'The lesson plan and messages are still saved.',
        createdAt: exchange.completedAt || exchange.createdAt,
        patch: { exchanges: { [exchange.id]: 'completed' } },
      })
    })
  }

  messages.forEach((message) => {
    if (message.senderId === me.id || seen.messages?.[message.id]) return
    const exchange = exchanges.find((item) => item.id === message.exchangeId)
    if (!exchange || !involves(exchange, me.id)) return
    items.push({
      id: `message:${message.id}`,
      group: 'lessons',
      href: `/lessons/${message.exchangeId}`,
      title: `${studentName(students, message.senderId)} sent a message`,
      body: message.body,
      createdAt: message.createdAt,
      patch: { messages: { [message.id]: true } },
    })
  })

  return items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export function countGroup(items, group) {
  return items.filter((item) => item.group === group).length
}

export function countForExchange(items, exchangeId) {
  return items.filter((item) => item.href === `/lessons/${exchangeId}`).length
}
