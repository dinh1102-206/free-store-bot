const cooldowns = new Map();

function checkCooldown(key, seconds) {
  const now = Date.now();
  const expires = cooldowns.get(key);
  if (expires && expires > now) {
    return Math.ceil((expires - now) / 1000);
  }
  cooldowns.set(key, now + seconds * 1000);
  return 0;
}

module.exports = { checkCooldown };
