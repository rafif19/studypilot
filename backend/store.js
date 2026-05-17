const { v4: uuidv4 } = require('uuid');

let drafts = [];

function addDraft(draft) {
  const entry = {
    ...draft,
    id: uuidv4(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  drafts.push(entry);
  return entry;
}

function getDrafts() {
  return drafts.filter(d => d.status === 'pending');
}

function removeDraft(id) {
  const draft = drafts.find(d => d.id === id);
  drafts = drafts.filter(d => d.id !== id);
  return draft;
}

function clearDrafts() {
  drafts = [];
}

function seedDemoDrafts() {
  drafts = [
    {
      id: uuidv4(),
      status: 'pending',
      createdAt: new Date().toISOString(),
      contactName: 'Maya Chen',
      to: 'maya.chen@example.com',
      eventType: 'BIRTHDAY',
      relationship: 'friend',
      eventDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      subject: 'Happy birthday, Maya!',
      body: 'Hi Maya,\n\nI saw your birthday is coming up and I wanted to wish you an amazing day. Let me know if you want to celebrate with coffee or dinner sometime soon.\n\nCheers,\n[Your Name]',
    },
    {
      id: uuidv4(),
      status: 'pending',
      createdAt: new Date().toISOString(),
      contactName: 'Professor Lewis',
      to: 'lewis.professor@example.edu',
      eventType: 'EXAM',
      relationship: 'professor',
      eventDate: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
      subject: 'Good luck on your thesis defense',
      body: 'Dear Professor Lewis,\n\nI wanted to wish you the best of luck with your thesis defense this week. I appreciate all the guidance you have provided to the team.\n\nSincerely,\n[Your Name]',
    },
    {
      id: uuidv4(),
      status: 'pending',
      createdAt: new Date().toISOString(),
      contactName: 'Jordan Patel',
      to: 'jordan.patel@example.com',
      eventType: 'INTERVIEW',
      relationship: 'teammate',
      eventDate: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
      subject: 'Great job on the interview prep',
      body: 'Hi Jordan,\n\nIt was great working with you on the interview prep this morning. I know you will do well — your presentation was strong and clear. Let me know if you want to review follow-up notes afterward.\n\nBest,\n[Your Name]',
    },
    {
      id: uuidv4(),
      status: 'pending',
      createdAt: new Date().toISOString(),
      contactName: 'Alex Rivera',
      to: 'alex.rivera@example.com',
      eventType: 'EVENT',
      relationship: 'acquaintance',
      eventDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      subject: 'Congrats on the competition win',
      body: 'Hello Alex,\n\nCongratulations on your recent competition win! I was really impressed by your project and would love to hear more about how it went.\n\nRegards,\n[Your Name]',
    },
  ];
  return drafts;
}

module.exports = { addDraft, getDrafts, removeDraft, clearDrafts, seedDemoDrafts };
