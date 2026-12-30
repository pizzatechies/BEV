// Limits on how many questions are answered, so that nobody can run up the bill.
// Counts are kept in memory and start again when the server restarts. The spending limit in the
// Claude Console is the one that always holds.
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

module.exports = function limits({ perDay, visitorPerDay = 40, visitorPerFiveMinutes = 10, now = Date.now }) {
  let day = 0;
  let total = 0;
  let visitors = new Map();

  // Counts the question and says whether to answer it.
  return function allow(visitor) {
    const time = now();
    if (Math.floor(time / DAY) !== day) {
      day = Math.floor(time / DAY);
      total = 0;
      visitors = new Map();
    }
    const asked = visitors.get(visitor) || [];
    const recent = asked.filter((t) => time - t < 5 * MINUTE).length;
    if (total >= perDay || asked.length >= visitorPerDay || recent >= visitorPerFiveMinutes) return false;
    total += 1;
    visitors.set(visitor, [...asked, time]);
    return true;
  };
};
