import { MEMBERS } from './data.js';

/**
 * Role responsibilities for Core Committee 2026–27.
 * Source: INFINITUS_Member_Role_Responsibilities.md
 * Keyed by stable member ID and name.
 */
export const ROLE_RESPONSIBILITIES_BY_ID = {
  f1: {
    team: 'Faculty',
    summary:
      'Serves as Faculty Coordinator for INFINITUS. Guides the club as Assistant Professor in the Humanities & Sciences (H & S) department, supports student leadership, advises on academic and institutional requirements, and helps ensure club activities align with college guidelines.',
  },
  m1: {
    team: 'Leadership',
    summary:
      'Provides overall leadership and direction for INFINITUS. Oversees the functioning of the club, coordinates with faculty and the executive team, approves major initiatives, represents the club officially, and ensures that club activities and objectives are carried out effectively.',
  },
  m2: {
    team: 'Leadership',
    summary:
      'Supports the President in managing the club and coordinates with different teams to ensure smooth execution of plans. Follows up on departmental progress, assists in decision-making, and helps maintain effective internal coordination.',
  },
  m3: {
    team: 'Leadership',
    summary:
      'Maintains official club records, meeting documentation, notices, schedules, approvals, communications, and other administrative documents. Ensures that important club information is properly recorded and organized.',
  },
  m4: {
    team: 'Leadership',
    summary:
      'Assists the Secretary and leadership team with administrative activities, documentation, communication, task follow-ups, scheduling, and coordination required for the smooth functioning of the club.',
  },
  m5: {
    team: 'Event Management',
    summary:
      'Manages the operational execution of club events. Coordinates venues, logistics, materials, volunteers, event schedules, and different departments to ensure that events are conducted smoothly and according to plan.',
  },
  m6: {
    team: 'Event Management',
    summary:
      'Develops and structures club events by preparing concepts, event formats, rounds, rules, schedules, judging criteria, scoring methods, and required resources. Coordinates with the event team during the planning stage.',
  },
  m7: {
    team: 'Event Management',
    summary:
      'Coordinates event operations, participant management, competition rounds, rules, schedules, and resource logistics to execute high-impact mathematical events.',
  },
  m8: {
    team: 'Event Management',
    summary:
      'Coordinates event execution, participant check-in, venue setups, stage flow, and material distribution for INFINITUS workshops, competitions, and seminars.',
  },
  m9: {
    team: 'Event Management',
    summary:
      'Supports event execution by coordinating participants, event materials, venue arrangements, schedules, and on-ground activities while ensuring that the planned event flow is maintained.',
  },
  m10: {
    team: 'Event Management',
    summary:
      'Coordinates on-ground event operations, participant guidance, venue arrangements, schedules, and logistics to ensure seamless execution of club activities.',
  },
  m11: {
    team: 'Technical Team',
    summary:
      'Leads the technical aspects of INFINITUS activities and digital systems. Oversees technical planning, online tools, registration systems, scoring systems, digital platforms, and technical readiness for events.',
  },
  m12: {
    team: 'Technical Team',
    summary:
      'Supports the technical team in managing digital forms, spreadsheets, registration systems, scoring, leaderboards, online tools, event-day technical setup, and troubleshooting.',
  },
  m13: {
    team: 'Creative & Media',
    summary:
      'Leads the creative direction of INFINITUS and maintains a consistent visual identity across club activities. Guides creative concepts, branding, promotional materials, and visual communication.',
  },
  m14: {
    team: 'Creative & Media',
    summary:
      "Manages the club's social media presence, including event promotions, announcements, updates, campaigns, posting schedules, and audience engagement.",
  },
  m15: {
    team: 'Creative & Media',
    summary:
      "Leads the poster design team and supervises the creation of event posters, banners, promotional graphics, and other visual materials while maintaining consistency with the club's identity.",
  },
  m16: {
    team: 'Creative & Media',
    summary:
      'Creates posters, promotional graphics, event creatives, and other visual materials based on confirmed event information and approved design requirements.',
  },
  m17: {
    team: 'Creative & Media',
    summary:
      "Designs posters, promotional creatives, announcements, and supporting graphics for INFINITUS activities while following the club's visual identity and design requirements.",
  },
  m18: {
    team: 'Creative & Media',
    summary:
      'Produces and edits promotional videos, reels, event highlights, recap videos, and other video-based content for INFINITUS.',
  },
  m19: {
    team: 'Photography',
    summary:
      'Leads photography coverage for INFINITUS events and activities. Plans coverage, coordinates photographers, ensures important moments are documented, and maintains the quality and organization of event photographs.',
  },
  m20: {
    team: 'Photography',
    summary:
      "Captures photographs during club events and activities for documentation, promotion, reports, social media, and the club's visual archive.",
  },
  m21: {
    team: 'Content & Documentation',
    summary:
      'Creates written content for event promotions, announcements, descriptions, captions, scripts, and other official communication requirements of INFINITUS.',
  },
  m22: {
    team: 'Content & Documentation',
    summary:
      'Develops event descriptions, announcements, promotional copy, captions, scripts, and other written content required for club activities and communications.',
  },
  m23: {
    team: 'Content & Documentation',
    summary:
      'Prepares and maintains official event reports and documentation, recording event activities, outcomes, participant experiences, and other relevant details for institutional records.',
  },
  m24: {
    team: 'Innovation & Outreach',
    summary:
      "Develops new and innovative ideas for INFINITUS activities and events. Explores new approaches, mathematical applications, technologies, collaborations, and concepts that can improve the club's activities.",
  },
  m25: {
    team: 'Innovation & Outreach',
    summary:
      "Handles public relations and external communication for INFINITUS. Coordinates with external organizations, clubs, institutions, guests, and other stakeholders while supporting the club's public image and outreach.",
  },
  m26: {
    team: 'Volunteers & Logistics',
    summary:
      'Manages the volunteer team by allocating responsibilities, coordinating communication, organizing volunteer support, and ensuring sufficient manpower for club events and activities.',
  },
  m27: {
    team: 'Volunteers & Logistics',
    summary:
      'Coordinates event logistics and supports discipline management during club activities. Helps organize materials, movement, venue requirements, participant coordination, and orderly execution of events.',
  },
  m28: {
    team: 'Volunteers & Logistics',
    summary:
      'Supports logistics and discipline management during events by coordinating materials, participant movement, venue arrangements, and on-ground requirements to maintain an organized event environment.',
  },
  m29: {
    team: 'Finance',
    summary:
      'Manages the financial activities of INFINITUS, including budgeting, expense tracking, financial records, reimbursements, and other approved financial requirements of the club.',
  },
};

/**
 * Safely normalizes member names for consistent matching across static and remote records:
 * - Trims leading and trailing whitespace
 * - Converts to lower-case for case-insensitive matching
 * - Collapses consecutive whitespace (spaces, tabs, newlines) to a single space
 * - Preserves letters, digits, and meaningful punctuation (e.g. dots, hyphens)
 */
export function normalizeMemberName(name) {
  if (!name || typeof name !== 'string') return '';
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Secondary canonical key that normalizes punctuation (e.g. initials with or without dots)
 * e.g., "Austin Joshua.M", "Austin Joshua M.", and "Austin Joshua M" all resolve identically.
 */
export function canonicalMemberKey(name) {
  return normalizeMemberName(name).replace(/\./g, ' ').replace(/\s+/g, ' ').trim();
}

const NAME_TO_ID = new Map(MEMBERS.map((m) => [normalizeMemberName(m.name), m.id]));
const CANONICAL_NAME_TO_ID = new Map(MEMBERS.map((m) => [canonicalMemberKey(m.name), m.id]));

export const ROLE_RESPONSIBILITIES = Object.fromEntries(
  Object.entries(ROLE_RESPONSIBILITIES_BY_ID).map(([id, val]) => [id, val])
);

/**
 * Retrieves role details by member ID, with normalized fallback by member name.
 * Robust against inconsistent whitespace, casing, and initial formatting.
 */
export function getRoleDetails(idOrMember) {
  if (!idOrMember) return null;

  // If an object is passed, check both id and name
  if (typeof idOrMember === 'object') {
    if (idOrMember.id && ROLE_RESPONSIBILITIES_BY_ID[idOrMember.id]) {
      return ROLE_RESPONSIBILITIES_BY_ID[idOrMember.id];
    }
    const nameKey = idOrMember.name;
    if (nameKey) {
      const norm = normalizeMemberName(nameKey);
      const idFromNorm = NAME_TO_ID.get(norm);
      if (idFromNorm && ROLE_RESPONSIBILITIES_BY_ID[idFromNorm]) {
        return ROLE_RESPONSIBILITIES_BY_ID[idFromNorm];
      }
      const canon = canonicalMemberKey(nameKey);
      const idFromCanon = CANONICAL_NAME_TO_ID.get(canon);
      if (idFromCanon && ROLE_RESPONSIBILITIES_BY_ID[idFromCanon]) {
        return ROLE_RESPONSIBILITIES_BY_ID[idFromCanon];
      }
    }
    return null;
  }

  const rawKey = String(idOrMember);
  if (ROLE_RESPONSIBILITIES_BY_ID[rawKey]) {
    return ROLE_RESPONSIBILITIES_BY_ID[rawKey];
  }

  const norm = normalizeMemberName(rawKey);
  const idFromNorm = NAME_TO_ID.get(norm);
  if (idFromNorm && ROLE_RESPONSIBILITIES_BY_ID[idFromNorm]) {
    return ROLE_RESPONSIBILITIES_BY_ID[idFromNorm];
  }

  const canon = canonicalMemberKey(rawKey);
  const idFromCanon = CANONICAL_NAME_TO_ID.get(canon);
  if (idFromCanon && ROLE_RESPONSIBILITIES_BY_ID[idFromCanon]) {
    return ROLE_RESPONSIBILITIES_BY_ID[idFromCanon];
  }

  return null;
}
