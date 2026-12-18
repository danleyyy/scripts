// Presses skill 1 (the basic attack) before every combat mission, so the
// client selects a monster first. Works for every bots script with no change
// to the script. Loads last, after lib/bot.ts has defined `bot`.

(function () {
  if (typeof bot === "undefined") return;
  const target = bot as any;

  for (const key of ["kill", "clear", "attack", "farm"]) {
    const original = target[key];
    if (typeof original !== "function") continue;

    target[key] = function (...args: unknown[]) {
      try {
        target.castSkill("1");
      } catch (e) {
        // A failed press must never stop the mission itself.
      }
      return original.apply(target, args);
    };
  }
})();
