/// name: Scarlet Sorceress farm
/// desc: Survival-first AFK rotation: Malevolence and Blood Lust heal when low, blood costs only with HP to spare, Crimson Ritual stacks capped.
/// autoload: Scarlet Sorceress

// Kit (aqwwiki.wikidot.com/scarlet-sorceress-0-ac): Blood Lust (auto, heals
// harder as hp falls, builds mana), Sanguine Pulse (0 mana, 10% max hp per
// target), Mirroring Arcane (25 mana, 8s), Malevolence (35 mana, 15s, heals you
// first), Crimson Ritual (0 mana, 10% max hp, stacks pacts to 5, 18s).

const EMERGENCY_HP = 55; // below this: heal first, pay no blood
const RITUAL_MIN_HP = 70; // Crimson Ritual needs at least this much hp
const MAX_STACKS = 3; // pact stacks to keep up (5 is stronger but costs 50% hp)
const PULSE_SPARE_HP = 40; // hp that must remain after Sanguine Pulse's cost
const MALEVOLENCE_MIN_HP = 60; // Malevolence as a plain damage burst

// Match a skill by name, falling back to its bar slot.
function pick(s, name, slot) {
  if (s.usable(name)) return name;
  if (s.usable(slot)) return slot;
  return null;
}

function policy(s) {
  const me = s.self;
  const target = s.target;

  if (!me || !me.alive) return null;

  // No target yet: the basic attack picks one, which starts the fight.
  if (!target || !target.alive) return pick(s, "Blood Lust", "aa");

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

  // Low hp: heal and kill, never pay blood.
  if (hp < EMERGENCY_HP) {
    const heal = pick(s, "Malevolence", "a3");
    if (heal) return heal;
    return pick(s, "Blood Lust", "aa") || pick(s, "Mirroring Arcane", "a2");
  }

  if (pactDue && hp >= RITUAL_MIN_HP) {
    const ritual = pick(s, "Crimson Ritual", "a4");
    if (ritual) return ritual;
  }

  const mirror = pick(s, "Mirroring Arcane", "a2");
  if (mirror) return mirror;

  if (hp >= MALEVOLENCE_MIN_HP) {
    const burst = pick(s, "Malevolence", "a3");
    if (burst) return burst;
  }

  if (hp >= pulseFloor) {
    const pulse = pick(s, "Sanguine Pulse", "a1");
    if (pulse) return pulse;
  }

  return pick(s, "Blood Lust", "aa");
}
