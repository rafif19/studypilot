// Relationship tag store
// In production: swap this object for a SQLite or Postgres table
const tags = {};

function getRelationship(email) {
  return tags[email.toLowerCase()] || 'acquaintance';
}

function saveTag(email, type) {
  const valid = ['professor', 'teammate', 'friend', 'acquaintance'];
  if (!valid.includes(type)) throw new Error('Invalid relationship type');
  tags[email.toLowerCase()] = type;
}

function getAllTags() {
  return tags;
}

module.exports = { getRelationship, saveTag, getAllTags };
