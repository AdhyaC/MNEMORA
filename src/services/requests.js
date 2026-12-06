// Every button/form builds a plain-English sentence; Groq in n8n works out the intent.
const q = (s) => `"${String(s).replace(/"/g, "'")}"`
const IST = '(Asia/Kolkata time)'

export const msg = {
  // briefing
  briefing: 'Show me my daily briefing',

  // calendar
  events: (range) => `Show my calendar events for ${range}`,
  createEvent: ({ title, date, start, end }) =>
    `Create a calendar event titled ${q(title)} on ${date} ` +
    (end ? `from ${start} to ${end}` : `starting at ${start}`) +
    ` ${IST}.`,
  updateEvent: (oldTitle, { newTitle, date, start, end }) =>
    `Update the calendar event ${q(oldTitle)}.` +
    (newTitle ? ` Rename it to ${q(newTitle)}.` : '') +
    (date && start
      ? ` Move it to ${date} starting at ${start}${end ? ` and ending at ${end}` : ''} ${IST}.`
      : ''),
  deleteEvent: (title) => `Delete the calendar event ${q(title)}`,

  // reminders
  reminders: 'Show my pending reminders',
  createReminder: ({ title, date, time }) =>
    `Remind me to ${title}` + (date ? ` on ${date}${time ? ` at ${time}` : ''} ${IST}` : ''),
  completeReminder: (title) => `Mark my reminder ${q(title)} as completed`,
  deleteReminder: (title) => `Delete my reminder ${q(title)}`,

  // commitments
  commitments: 'Show my commitments',
  waitingOn: 'What am I waiting for someone to do?',
  extractCommitments: 'Find commitments in my emails',
  createCommitment: ({ title, description, deadline, person }) =>
    `Track a new commitment: ${q(title)}.` +
    (description ? ` Details: ${description}.` : '') +
    (deadline ? ` Deadline: ${deadline}.` : '') +
    (person ? ` Person responsible: ${person}.` : ''),
  updateCommitment: (title, { description, deadline, person }) =>
    `Update my commitment ${q(title)}:` +
    (description ? ` set the description to ${q(description)}.` : '') +
    (deadline ? ` set the deadline to ${deadline}.` : '') +
    (person ? ` set the person responsible to ${person}.` : ''),
  completeCommitment: (title) => `Mark my commitment ${q(title)} as completed`,
  deleteCommitment: (title) => `Delete my commitment ${q(title)}`,

  // emails
  latestEmails: 'Show my latest emails',
  inboxSummary: 'Summarize my inbox',
  needsReply: 'Do I need to reply to anything?',
  emailsFrom: (who) => `Find emails from ${who}`,
  emailsAbout: (topic) => `Find emails about ${topic}`,
  draftReply: ({ who, subject, notes }) =>
    `Draft a reply to the email from ${who}` +
    (subject ? ` about ${q(subject)}` : '') +
    '.' +
    (notes ? ` ${notes}` : ''),
}