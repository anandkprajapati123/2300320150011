const priority = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

function sortFn(a, b) {
  const p1 = priority[a.Type] || 0;
  const p2 = priority[b.Type] || 0;

  if (p1 !== p2) return p2 - p1;

  return new Date(b.Timestamp) - new Date(a.Timestamp);
}

module.exports = sortFn;