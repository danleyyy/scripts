/// name: Blood Sorceress farm
/// desc: Arcane Pact up, Enmity on cooldown, three-target skills in between; picks skills by bar slot so names cannot break it.
/// autoload: Blood Sorceress

// Slots, not names: aa Red Lust (auto), a1 Blood Pulse (0/12s, costs 10% hp
// per target), a2 Mirroring Magic (15/8s), a3 Enmity (25/20s), a4 Blood Ritual
// (0/10s, costs 10% hp, gives Arcane Pact +100% spell damage for 20s).
// Mana comes only from landed hits, so the auto is what pays for a2 and a3.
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
  const pulseFloor = 30 + crowd * 10;

  if (pactDue && hp >= 50 && s.usable("a4")) return "a4";
  if (hp >= 50 && s.usable("a3")) return "a3";
  if (s.usable("a2")) return "a2";
  if (hp >= pulseFloor && s.usable("a1")) return "a1";

  return s.usable("aa") ? "aa" : null;
}
