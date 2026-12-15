import { createAvatar } from '../utils/avatars.js'

function sid(n) {
  return `8f1a2c10-6b4d-4e1a-9c11-${n.toString(16).padStart(12, '0')}`
}

function skill(id, name, category, createdAt) {
  return { id: sid(id), name, category, createdAt }
}

export const SEED_PROFILES = [
  {
    id: sid(1),
    fullName: 'Ushna Nazish',
    email: 'ushna@exchango.dev',
    university: 'University of Toronto',
    department: 'Visual Arts & Design',
    bio: 'I design brand identities and campaign visuals for student clubs. I want a Python partner so I can automate the repetitive parts of my design workflow.',
    createdAt: '2026-02-11T15:00:00.000Z',
    offeredSkills: [skill(101, 'Graphic Designing', 'Graphic Design', '2026-02-11T15:05:00.000Z')],
    desiredSkills: [skill(102, 'Python Programming', 'Programming', '2026-02-11T15:06:00.000Z')],
  },
  {
    id: sid(2),
    fullName: 'Ali Hassan',
    email: 'ali@exchango.dev',
    university: 'Georgia Institute of Technology',
    department: 'Computer Science',
    bio: 'I teach Python through small, useful projects like data cleanup and beginner APIs. I want a designer who can make my portfolio look as sharp as the code behind it.',
    createdAt: '2026-02-18T15:00:00.000Z',
    offeredSkills: [skill(201, 'Python Programming', 'Programming', '2026-02-18T15:05:00.000Z')],
    desiredSkills: [skill(202, 'Graphic Designing', 'Graphic Design', '2026-02-18T15:06:00.000Z')],
  },
  {
    id: sid(3),
    fullName: 'Sara Khan',
    email: 'sara@exchango.dev',
    university: 'Carnegie Mellon University',
    department: 'Human-Computer Interaction',
    bio: 'I build accessible websites and design product flows for class startups. I want to learn video editing so my case-study reels feel as considered as the interfaces.',
    createdAt: '2026-03-02T15:00:00.000Z',
    offeredSkills: [
      skill(301, 'Web Development', 'Web Development', '2026-03-02T15:05:00.000Z'),
      skill(302, 'UI/UX Design', 'UI/UX Design', '2026-03-02T15:06:00.000Z'),
    ],
    desiredSkills: [skill(303, 'Video Editing', 'Video Editing', '2026-03-02T15:07:00.000Z')],
  },
  {
    id: sid(4),
    fullName: 'Faras Ahmed',
    email: 'faras@exchango.dev',
    university: 'New York University',
    department: 'Film & Media Studies',
    bio: 'I edit short documentaries and shoot campus stories. I am learning to put that work on a website I built myself.',
    createdAt: '2026-03-09T15:00:00.000Z',
    offeredSkills: [
      skill(401, 'Video Editing', 'Video Editing', '2026-03-09T15:05:00.000Z'),
      skill(402, 'Photography', 'Photography', '2026-03-09T15:06:00.000Z'),
    ],
    desiredSkills: [skill(403, 'Web Development', 'Web Development', '2026-03-09T15:07:00.000Z')],
  },
  {
    id: sid(5),
    fullName: 'Hania Noor',
    email: 'hania@exchango.dev',
    university: 'Bocconi University',
    department: 'Marketing',
    bio: 'I write landing pages and plan digital campaigns for student founders. I want stronger photography and a clearer business strategy for my own projects.',
    createdAt: '2026-04-04T15:00:00.000Z',
    offeredSkills: [
      skill(501, 'Content Writing', 'Content Writing', '2026-04-04T15:05:00.000Z'),
      skill(502, 'Digital Marketing', 'Digital Marketing', '2026-04-04T15:06:00.000Z'),
    ],
    desiredSkills: [
      skill(503, 'Photography', 'Photography', '2026-04-04T15:07:00.000Z'),
      skill(504, 'Business Strategy', 'Business', '2026-04-04T15:08:00.000Z'),
    ],
  },
  {
    id: sid(6),
    fullName: 'Zain Raza',
    email: 'zain@exchango.dev',
    university: 'Rhode Island School of Design',
    department: 'Photography',
    bio: 'I shoot portraits and product photos in natural light. I need help turning that portfolio into a marketing plan people actually see.',
    createdAt: '2026-04-16T15:00:00.000Z',
    offeredSkills: [skill(601, 'Photography', 'Photography', '2026-04-16T15:05:00.000Z')],
    desiredSkills: [skill(602, 'Digital Marketing', 'Digital Marketing', '2026-04-16T15:06:00.000Z')],
  },
  {
    id: sid(7),
    fullName: 'Ayesha Siddiqui',
    email: 'ayesha@exchango.dev',
    university: 'Aalto University',
    department: 'Information Design',
    bio: 'I use Python to explore datasets and explain them visually. I want layout, branding, and interface skills so the work is as clear as the analysis.',
    createdAt: '2026-05-07T15:00:00.000Z',
    offeredSkills: [skill(701, 'Python Programming', 'Programming', '2026-05-07T15:05:00.000Z')],
    desiredSkills: [
      skill(702, 'Graphic Designing', 'Graphic Design', '2026-05-07T15:06:00.000Z'),
      skill(703, 'UI/UX Design', 'UI/UX Design', '2026-05-07T15:07:00.000Z'),
    ],
  },
  {
    id: sid(8),
    fullName: 'Omar Qureshi',
    email: 'omar@exchango.dev',
    university: 'University of Amsterdam',
    department: 'Business Administration',
    bio: 'I help student founders with offers, pricing, and business plans, and I coach presentation days. I want sharper writing and marketing so those ideas travel further than a slide deck.',
    createdAt: '2026-06-01T15:00:00.000Z',
    offeredSkills: [
      skill(801, 'Business Strategy', 'Business', '2026-06-01T15:05:00.000Z'),
      skill(802, 'Public Speaking', 'Other', '2026-06-01T15:06:00.000Z'),
    ],
    desiredSkills: [
      skill(803, 'Digital Marketing', 'Digital Marketing', '2026-06-01T15:07:00.000Z'),
      skill(804, 'Content Writing', 'Content Writing', '2026-06-01T15:08:00.000Z'),
    ],
  },
]

export function buildSeedUsers(passwordHash) {
  return SEED_PROFILES.map((profile, index) => ({
    ...profile,
    offeredSkills: profile.offeredSkills.map((item) => ({ ...item })),
    desiredSkills: profile.desiredSkills.map((item) => ({ ...item })),
    avatarUrl: createAvatar(profile.fullName, index),
    passwordHash,
    notifications: { requests: true, updates: true },
  }))
}
