/// name: Royal BattleMage
/// desc: Enchanted Blade into Arcane Devastation and Arcane Fire, Explosive Shield when hurt.
/// autoload: Royal BattleMage

// Kit from aqwwiki.wikidot.com/royal-battlemage:
// Arcane Strike (0/2s, +10 mana), Arcane Devastation (50/10s), Arcane Fire
// (0/7s), Explosive Shield (20/23s), Enchanted Blade (40/4s, 3s of +80% out).
// Devastation, Fire and the Shield heal get stronger at low mana.
function policy(s) {
  const me = s.self;
  const target = s.target;

  if (!me || !me.alive) return null;

  if (me.hpPct < 60 && s.usable("Explosive Shield")) return "Explosive Shield";

  if (!target) return null;

  // Open the damage window only with mana for Blade (40) + Devastation (50).
  const nukeSoon = s.ready("Arcane Devastation") || s.ready("Arcane Fire");
  if (!me.aura("Enchanted Blade") && nukeSoon && me.mp >= 90
      && s.usable("Enchanted Blade")) {
    return "Enchanted Blade";
  }

  if (s.usable("Arcane Devastation")) return "Arcane Devastation";
  if (s.usable("Arcane Fire")) return "Arcane Fire";

  return s.usable("Arcane Strike") ? "Arcane Strike" : null;
}
