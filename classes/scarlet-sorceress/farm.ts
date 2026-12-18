/// name: Scarlet Sorceress farm
/// desc: Never idles: skips a skill the game keeps refusing, falls back to Blood Lust, heals when low, pays blood only with HP to spare.
/// autoload: Scarlet Sorceress

// Kit (aqwwiki.wikidot.com/scarlet-sorceress-0-ac): Blood Lust (auto, heals
// harder as hp falls, builds mana), Sanguine Pulse (0 mana, 10% max hp per
// target), Mirroring Arcane (25 mana, 8s), Malevolence (35 mana, 15s, heals you
// first), Crimson Ritual (0 mana, 10% max hp, stacks pacts, 18s).

const EMERGENCY_HP = 40; // below this: heal first, pay no blood
const RITUAL_MIN_HP = 60; // Crimson Ritual needs at least this much hp
const MAX_STACKS = 3; // pact stacks to keep up
const PULSE_SPARE_HP = 25; // hp that must remain after Sanguine Pulse's cost
const MALEVOLENCE_MIN_HP = 45; // Malevolence as a plain damage burst
const SKIP_TICKS = 6; // ticks to leave a refused skill alone

// Match a skill by name, falling back to its bar slot. Returns the usable name.
function pick(s, blocked, name, slot) {
  if (blocked[name]) return null;
  if (s.usable(name)) return name;
  if (s.usable(slot)) return name;
  return null;
}

function decide(s, blocked) {
  const me = s.self;
  const target = s.target;
  if (!me || !me.alive) return null;

  // Blood Lust is the basic attack and is always the last resort, usable or not,
  // so the character never stands still.
  const auto = "Blood Lust";
  if (!target || !target.alive) return auto;

  const hp = me.hpPct;
  const pact = me.aura("Arcane Pact");
  const stacks = pact && typeof pact.stacks === "number" ? pact.stacks : -1;
  const pactDue = !pact || pact.remainingMs < 4000 || (stacks >= 0 && stacks < MAX_STACKS);

  let crowd = 0;
  for (let i = 0; i < s.monsters.length; i++) {
    if (s.monsters[i] && s.monsters[i].alive) crowd++;
  }
  if (crowd > 3) crowd = 3;
  if (crowd < 1) crowd = 1;
  const pulseFloor = crowd * 10 + PULSE_SPARE_HP;

  // Mirroring Arcane costs no hp, so it stays allowed here.
  if (hp < EMERGENCY_HP) {
    return pick(s, blocked, "Malevolence", "a3") || pick(s, blocked, "Mirroring Arcane", "a2") || auto;
  }

  if (pactDue && hp >= RITUAL_MIN_HP) {
    const ritual = pick(s, blocked, "Crimson Ritual", "a4");
    if (ritual) return ritual;
  }

  const mirror = pick(s, blocked, "Mirroring Arcane", "a2");
  if (mirror) return mirror;

  if (hp >= MALEVOLENCE_MIN_HP) {
    const burst = pick(s, blocked, "Malevolence", "a3");
    if (burst) return burst;
  }

  if (hp >= pulseFloor) {
    const pulse = pick(s, blocked, "Sanguine Pulse", "a1");
    if (pulse) return pulse;
  }

  return auto;
}

function policy(s) {
  const mem = s.memory;
  mem.tick = (mem.tick || 0) + 1;
  mem.until = mem.until || {};

  const blocked = {};
  for (const name in mem.until) {
    if (mem.until[name] > mem.tick) blocked[name] = true;
  }

  let choice = decide(s, blocked);

  // A real cast starts a cooldown, so the same skill twice in a row means the
  // game refused it ("not ready yet", out of range). Leave it alone for a while
  // and use the next best thing instead of repeating it.
  if (choice && choice !== "Blood Lust" && choice === mem.last) {
    mem.until[choice] = mem.tick + SKIP_TICKS;
    blocked[choice] = true;
    choice = decide(s, blocked);
  }

  mem.last = choice;
  return choice;
}
