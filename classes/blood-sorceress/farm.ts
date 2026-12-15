/// name: Blood Sorceress farm
/// desc: Skills 2 to 5 only (never the first skill). Arcane Pact up, Enmity and Mirroring Magic on cooldown, blood costs paid only with HP to spare.
/// autoload: Blood Sorceress

// Slots, not names: a1 Blood Pulse (0/12s, costs 10% hp per target),
// a2 Mirroring Magic (15/8s), a3 Enmity (25/20s), a4 Blood Ritual (0/10s,
// costs 10% hp, Arcane Pact +100% spell damage 20s). The first skill (aa,
// Red Lust) is never cast. Landed skills still give mana.

const RITUAL_MIN_HP = 60; // Blood Ritual needs at least this much hp
const ENMITY_MIN_HP = 60; // Enmity damages you a moment after it heals
const PULSE_SPARE_HP = 10; // hp that must remain after Blood Pulse's cost
const AUTO_BELOW_HP = 0; // set to e.g. 25 to allow the first skill as an emergency heal

function policy(s) {
  const me = s.self;
  const target = s.target;

  if (!me || !me.alive) return null;
  if (!target) return null;

  const hp = me.hpPct;
  const pact = me.aura("Arcane Pact");
  const pactDue = !pact || pact.remainingMs < 3000;

  let crowd = 0;
  for (let i = 0; i < s.monsters.length; i++) {
    if (s.monsters[i] && s.monsters[i].alive) crowd++;
  }
  if (crowd > 3) crowd = 3;
  if (crowd < 1) crowd = 1;
  const pulseFloor = crowd * 10 + PULSE_SPARE_HP;

  if (pactDue && hp >= RITUAL_MIN_HP && s.usable("a4")) return "a4";
  if (hp >= ENMITY_MIN_HP && s.usable("a3")) return "a3";
  if (s.usable("a2")) return "a2";
  if (hp >= pulseFloor && s.usable("a1")) return "a1";

  if (AUTO_BELOW_HP > 0 && hp < AUTO_BELOW_HP && s.usable("aa")) return "aa";
  return null;
}
