/* =========================================================================
   ENGINE — port of GameContext.tsx
   ========================================================================= */
const PRACTICE_GO317=window.__srPracticeRequested317===true;
const LAB_CUTOVER_GO222 = !PRACTICE_GO317&&new URLSearchParams(location.search).get("labCutover")==="1";
const SAVE_KEY = LAB_CUTOVER_GO222?ShadowreachForgeCutoverLab.KEY:"shadowreach.forge-laboratory.go215.save.v1"; // Never the actual player key
// Build id is deliberately independent from SAVE_VERSION: changing the web build
// must never migrate or erase the player's local progression.
const APP_BUILD = document.querySelector('meta[name="shadowreach-build"]')?.content || "2026.09.06.50";
let freshnessCheckBusy = false;
let lastFreshnessCheck = 0;
let freshnessController320 = null;
let freshnessLeaving320 = false;
function stopFreshnessForDeparture320(){
  freshnessLeaving320 = true;
  if(freshnessController320)freshnessController320.abort();
}
window.addEventListener("pagehide",stopFreshnessForDeparture320);

function remoteBuildFromHTML(html) {
  const m = String(html || "").match(/<meta\s+name=["']shadowreach-build["']\s+content=["']([^"']+)["']/i)
    || String(html || "").match(/<meta\s+content=["']([^"']+)["']\s+name=["']shadowreach-build["']/i);
  return m ? m[1] : "";
}
function cacheBustedGameURL(build) {
  const u = new URL(location.href);
  u.searchParams.delete("__sr_probe");
  u.searchParams.set("v", build || Date.now().toString());
  return u.toString();
}
async function checkForFreshBuild(force) {
  if (PRACTICE_GO317 || freshnessLeaving320 || !forgeLabOwnerGO215 || saveLoadGuardV430.blocked || freshnessCheckBusy) return false;
  const now = Date.now();
  if (!force && now - lastFreshnessCheck < 15000) return false;
  lastFreshnessCheck = now; freshnessCheckBusy = true;
  const probeController=new AbortController();freshnessController320=probeController;
  try {
    const probe = new URL(location.href);
    probe.searchParams.set("__sr_probe", String(now));
    const res = await fetch(probe.toString(), { signal:probeController.signal, cache: "no-store", headers: { "Cache-Control": "no-cache" } });
    if (!res.ok) return false;
    const remote = remoteBuildFromHTML(await res.text());
    if(freshnessLeaving320||probeController.signal.aborted)return false;
    if (remote && remote !== APP_BUILD && /^2026\.\d{2}\.\d{2}\.go\d+-forge-lab$/.test(remote)) {
      if(!persistBeforeReloadGO160())return false;
      location.replace(cacheBustedGameURL(remote));
      return true;
    }
  } catch (e) {
    // Offline play remains available. A failed version probe must never block boot.
    if(!probeController.signal.aborted&&!freshnessLeaving320)console.warn("version check failed", e);
  } finally { if(freshnessController320===probeController)freshnessController320=null;freshnessCheckBusy = false; }
  return false;
}
/* GO160: never reload a playable profile if the latest save cannot be verified. */
function persistBeforeReloadGO160(){
 if(SMOKE){if(!forgeLabOwnerGO215||saveLoadGuardV430.blocked)return false;try{flushRewards();return saveNow()===true&&forgeJournalGO214.readVerified().ok;}catch(_){return false;}}
 if(saveLoadGuardV430.blocked)return false;
 try{
  // Pay pending campaign rewards before the persistence check.
  if(typeof flushRewards==="function")flushRewards();
  if(saveNow()!==true)return false;
  const raw=localStorage.getItem(SAVE_KEY);
  return typeof raw==="string"&&raw===JSON.stringify(S);
 }catch(_){return false;}
}
function forceFreshReload() {
  if(!persistBeforeReloadGO160()){
    if(typeof toast==="function")toast("Mise à jour annulée : sauvegarde non vérifiée. Exporte ta partie avant de réessayer.",false);
    return false;
  }
  location.replace(cacheBustedGameURL(Date.now().toString()));
  return true;
}


let S = defaultState("Héros");      // player state
let D = computeDerived(S);          // derived stats
let combat = null;                  // active Combat
let rewardAcc = { gold: 0, exp: 0 };
// Sommes RÉELLEMENT créditées pendant l'étage courant. Contrairement à rewardAcc
// (qui contient des récompenses brutes en attente), ce compteur survit aux flush de
// 500 ms afin que la notification de fin d'étage puisse afficher 100 % du gain.
let floorRewardPaid = { floor: null, gold: 0, exp: 0 };
let dirty = false;
let offlineRecap = null;

/* -------- state mutation -------- */
function practiceSlotNotice333(title,sub,dest){
  // Let the first-time guide or an open dialog take precedence. Show the unlock
  // once the player can actually use it, instead of hiding it behind that layer.
  let tries=0;
  function show(){
    if(document.hidden||document.querySelector("#starterLesson325:not([hidden]),#overlay")){
      if(++tries<300)setTimeout(show,350);
      return;
    }
    rewardPop(title,sub,false,"go",dest,6200);
  }
  setTimeout(show,350);
}
function update(fn, opts) {
  const beforePower = Number(S.power || computePower(S) || 0);
  const practiceSlots=window.__srPracticeRequested317;
  const beforeSkills=practiceSlots?practiceSkillCapacity333(S):0;
  const beforePets=practiceSlots?petSlotCapacityGO124(S):0;
  const beforeRecord=practiceSlots?Number(S.recordFloor)||0:0;
  fn(S);
  if(practiceSlots){
    const skills=practiceSkillCapacity333(S),pets=petSlotCapacityGO124(S);
    const earned=Math.max(beforeSkills,skills);
    if(earned>1)S.practiceSkillSlots333=earned;
    const earnedPets=Math.max(beforePets,pets);
    if(earnedPets>1)S.petSlotsEarnedGO124=earnedPets;
    if(Number(S.recordFloor)>beforeRecord){
      if(skills>beforeSkills)practiceSlotNotice333("Nouvelle place de compétence","Ouvrir les compétences","competences");
      if(pets>beforePets)practiceSlotNotice333("Nouveau renfort familier","Ouvrir les familiers","familiers");
    }
  }
  S.power = computePower(S);
  D = computeDerived(S);
  const delta = Math.round(S.power - beforePower);
  if (delta && !(opts && opts.suppressPowerDelta)) queuePowerDelta(delta);
  dirty = true;
  if (!(opts && opts.skipRender)) scheduleRender();
}
function refreshDerived() { D = computeDerived(S); }

/* -------- persistence -------- */
/* The regression harness runs the game in an iframe with ?smoke=1. It must
   start from the same state every time and must never touch a real save, so in
   that mode the game neither reads nor writes localStorage. Without this a run
   inherits whatever the browser happens to hold -- and a hand-edited save could
   make every combat check fail for reasons that have nothing to do with the
   code being tested. */
const SMOKE = true; // laboratory only
const SAVE_BACKUP_PREFIX = "shadowreach.save.backup.v340.";
const SAVE_RESCUE_KEY = "shadowreach.save.rescue.v430";
let saveLoadGuardV430 = { status: "pending", blocked: false, reason: "", error: "" };

function hasLocalRecoveryV430() {
  // Any nonempty recovery bytes are evidence of an existing profile, even if
  // a damaged slot needs manual inspection. Never let it become a new game.
  const protectedKeys = new Set([SAVE_RESCUE_KEY, "shadowreach.save.best.v433",
    "shadowreach.save.preimport.v207", "shadowreach.save.preimport.go138", "shadowreach.save.pretest.go157"]);
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i) || "";
    if (protectedKeys.has(key) || key.indexOf(SAVE_BACKUP_PREFIX) === 0 || key.indexOf("shadowreach.save.preimport.go139") === 0) {
      if (localStorage.getItem(key) !== null) return true;
    }
  }
  return false;
}
function isStartupSaveV430(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;
  if (!Array.isArray(raw.inventory) || !raw.equipped ||
      typeof raw.equipped !== "object" || Array.isArray(raw.equipped)) return false;
  if (raw.pets != null && !Array.isArray(raw.pets)) return false;
  const fields = ["level", "floor", "recordFloor"];
  const present = fields.filter(k => raw[k] != null);
  if (!present.length || present.some(k => !Number.isFinite(Number(raw[k])) || Number(raw[k]) < 1)) return false;
  return raw.version != null || raw.v != null || typeof raw.playerName === "string" ||
    ["stats", "forge", "raids", "skills", "pets"].some(k => raw[k] != null);
}

function publishSaveLoadGuardV430() {
  try {
    window.__srSaveLoadGuardV430 = Object.assign({}, saveLoadGuardV430, {
      allowWrite: function () {
        if(SMOKE&&saveLoadGuardV430.blocked)return;
        saveLoadGuardV430.blocked = false;
        saveLoadGuardV430.reason = "user-authorized";
        publishSaveLoadGuardV430();
      }
    });
  } catch (_) { }
}

let forgeJournalGO214=null,forgeLabOwnerGO215=null,forgeLabRestoredGO215=null;
const LAB_PERSIST_GO215 = PRACTICE_GO317||LAB_CUTOVER_GO222||new URLSearchParams(location.search).get("labPersist")==="1";
function resetForgeJournalGO214(){
 if(forgeLabOwnerGO215){forgeJournalGO214=forgeLabOwnerGO215.session;return;}
 const storage=ShadowreachForgeSession.memoryStorage();
 forgeJournalGO214=ShadowreachForgeSession.create(storage,"forge-lab-memory",null);
}
function forgeCheckpointGO214(state=S){
 if(!forgeJournalGO214)return {ok:false,reason:"journal-not-ready"};
 if(saveLoadGuardV430.blocked)return {ok:false,reason:"save-blocked"};
 const candidate=forgeLabOwnerGO215?Object.assign({},state,{lastSeen:Date.now()}):state;
 const r=forgeJournalGO214.checkpoint(candidate);
 if(r.ok&&forgeLabOwnerGO215)state.lastSeen=candidate.lastSeen;
 if(!r.ok){saveLoadGuardV430.blocked=true;saveLoadGuardV430.reason=r.reason;publishSaveLoadGuardV430();cancelForgeWorkGO211();}
 return r;
}
function saveNow() {
  if (SMOKE) {
    if(!forgeJournalGO214)return;
    const r=forgeCheckpointGO214();
    if(r.ok)dirty=false;
    return r.ok;
  }
  if (saveLoadGuardV430.blocked) {
    console.warn("save blocked after failed local save load", saveLoadGuardV430.reason);
    return false;
  }
  try {
    S.lastSeen = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(S));
    dirty = false;
    return true;
  } catch (e) { console.warn("save failed", e); }
  return false;
}
function loadSave() {
  if (SMOKE) {
    saveLoadGuardV430 = { status: forgeLabOwnerGO215?"lab-persistent":"smoke", blocked: false, reason: "", error: "" };
    publishSaveLoadGuardV430();
    return forgeLabRestoredGO215;
  }
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw === null) {
      const recoverable = hasLocalRecoveryV430();
      saveLoadGuardV430 = {
        status: "missing", blocked: recoverable,
        reason: recoverable ? "main-missing-recovery-present" : "new-player", error: ""
      };
      publishSaveLoadGuardV430();
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!isStartupSaveV430(parsed)) throw new Error("Unrecognized local save");
    const loaded = migrate(parsed, "Héros");
    saveLoadGuardV430 = { status: "loaded", blocked: false, reason: "", error: "" };
    publishSaveLoadGuardV430();
    return loaded;
  } catch (e) {
    saveLoadGuardV430 = {
      status: "error", blocked: true, reason: "main-unreadable",
      error: String(e && e.message || e || "unknown")
    };
    publishSaveLoadGuardV430();
    console.warn("save load failed; automatic writes are blocked", e);
    return null;
  }
}

/* -------- daily reset & offline -------- */
function applyRaidKeyReset(s, now) {
  // V518: raid keys use ONLY the real device calendar. Never trust a supplied
  // timestamp: callers may pass simulated time after using accelerators.
  const keyDay = raidKeyResetDayKey(Date.now());
  if (s.lastKeyReset === keyDay) return false;
  RAID_IDS.forEach((r) => {
    // tree-granted keys raise both the daily refill and the cap for that raid
    const bonus = (s.raidKeyAlloc || {})[r] || 0;
    s.raids[r].keys = Math.min(RULES.RAID_KEY_CAP + bonus,
      s.raids[r].keys + RULES.RAID_FREE_KEYS + bonus);
  });
  s.adKeysToday = 0;
  s.lastKeyReset = keyDay;
  return true;
}
function applyDailyReset(s, now) {
  const at = now == null ? simulatedNow(s) : Number(now);
  applyRaidKeyReset(s);
  const t = simulatedDateStr(s, (now == null ? Date.now() : Number(now) - Math.max(0, Number(s.simulatedMs) || 0)));
  if (s.eventDay !== t) { s.eventDay = t; s.eventClaims = {}; s.eventProgress = {}; }
  return s;
}
function applyOffline(s) {
  const now = Date.now();
  let elapsed = (now - (s.lastSeen || now)) / 1000;
  // a device clock moved backwards must never produce anything, and the
  // Autonomie cap means a clock moved forwards can at most fill the reserve
  // once -- there is no backend here to verify elapsed time against
  if (!isFinite(elapsed) || elapsed < 0) elapsed = 0;
  harvestAdvance(s, elapsed);
  s.lastSeen = now;
  return s;
}
/* Hero level retirement prototype: legacy level/XP/stat points are kept
   intact for existing save validation and combat power. No new hero XP
   or stat points are earned here. Do not release before replacing all gates. */
function grantLevels(s) {
  return s;
}

/* -------- enemy / wave construction -------- */
/* V380: abilities whose damage is not derived from enemy.dmg still need the
   same global -40% damage pass. Attacks already based on enemy.dmg inherit the
   nerf from the enemy balance authority and are intentionally not scaled twice. */
function enemyAbilityDamageV380(raw) {
  return Math.max(1, Math.floor(Math.max(0, Number(raw) || 0) * 0.60));
}
window.__srEnemyAbilityDamageV380 = enemyAbilityDamageV380;
function enemyAbilityDamageV381(raw) {
  return Math.max(1, Math.floor(enemyAbilityDamageV380(raw) * 0.50));
}
window.__srEnemyAbilityDamageV381 = enemyAbilityDamageV381;

/* ---- elite abilities ------------------------------------------------------
   One per elite, taken from what its artwork already shows: the Chevalier has a
   shield, the Bete de Guerre is soaked in blood, the Seigneur burns. Each hooks
   the combat at one of four points and nowhere else, so an ability can never
   half-apply:

     tick(c, e, dt)          once a frame, for timers and thresholds
     filter(c, e, dmg, src, crit)  incoming damage, before it lands
     onLand(c, e)            when this enemy lands a blow on the hero
     state(e)                the one word shown under its name

   `src` is "weapon", "skill" or "dot", so a shield can stop steel and let
   sorcery through. Unimplemented ids simply resolve to nothing.
   -------------------------------------------------------------------------- */
const ELITE_ABIL = {
  // the spiked shield in the art, raised on a cycle
  garde: {
    label: "Garde", c: "#CFE0FF",
    tick(c, e, dt) {
      e.abilCd = (e.abilCd == null ? 1.5 : e.abilCd) - dt;
      if (e.abilCd <= 0) { e.abilCd = 11; e.guard = 5; addBurst(c, "hit", e.x, "#CFE0FF"); }
      if (e.guard > 0) e.guard = Math.max(0, e.guard - dt);
    },
    filter(c, e, dmg, src) {
      // steel stops on the shield; a spell goes around it
      return (e.guard > 0 && src === "weapon") ? Math.max(1, Math.floor(dmg * 0.2)) : dmg;
    },
    state(e) { return e.guard > 0 ? "GARDE" : ""; },
  },
  // blood-soaked, twin-axed: it gets worse as it dies
  furie: {
    label: "Furie", c: "#FF5A5A",
    tick(c, e) {
      if (!e.frenzy && e.hp <= e.maxHP * 0.4) { e.frenzy = true; addShake(c, 4); }
    },
    state(e) { return e.frenzy ? "FURIE" : ""; },
  },
  // spirit skulls circling his staff: they keep him standing until you cut them
  esprits: {
    label: "Esprits", c: "#7ED321",
    tick(c, e, dt, now) {
      const mine = c.enemies.filter((x) => x.alive && x.minionOf === e.id);
      // they pour life back into him for as long as one of them lives
      if (mine.length) {
        e._heal = (e._heal || 0) + dt;
        if (e._heal >= 1) {
          e._heal = 0;
          const h = Math.max(1, Math.floor(e.maxHP * 0.02 * mine.length));
          e.hp = Math.min(e.maxHP, e.hp + h);
          c.floats.push({ id: rid(), x: e.x, val: h, crit: false, color: "#7ED321", born: now, heal: true });
        }
      }
      e.abilCd = (e.abilCd == null ? 1.2 : e.abilCd) - dt;
      if (e.abilCd > 0 || mine.length >= 2) return;
      e.abilCd = 10;
      // summoning stops once he is nearly down, so a fight always terminates
      if (e.hp <= e.maxHP * 0.25) return;
      for (let k = mine.length; k < 2; k++) {
        c.enemies.push(spawnMinion(c, e, "Esprit", 0.10, 0.35, "#7ED321", 34 + k * 30));
      }
      addBurst(c, "hit", e.x, "#7ED321");
    },
    state(e) { return "ESPRITS"; },
  },
  // the four void orbs in the art are targets in their own right
  orbes: {
    label: "Orbes", c: "#B15CF6",
    tick(c, e, dt) {
      if (!e._orbs) {
        e._orbs = true;
        for (let k = 0; k < 4; k++) c.enemies.push(spawnMinion(c, e, "Orbe", 0.06, 0, "#B15CF6", 26 + k * 24));
      }
    },
    filter(c, e, dmg) {
      const left = c.enemies.filter((x) => x.alive && x.minionOf === e.id).length;
      return left ? Math.max(1, Math.floor(dmg * 0.4)) : dmg;
    },
    state(e) {
      const left = combat ? combat.enemies.filter((x) => x.alive && x.minionOf === e.id).length : 0;
      return left ? "ORBES " + left : "";
    },
  },
  // moss-covered stone shot through with blue crystal: it hardens, then returns
  // everything it swallowed on its next swing
  cristal: {
    label: "Cristallisation", c: "#3FA7FF",
    tick(c, e, dt) {
      e.abilCd = (e.abilCd == null ? 1.8 : e.abilCd) - dt;
      if (e.abilCd <= 0) { e.abilCd = 13; e.crystal = 4; addBurst(c, "hit", e.x, "#3FA7FF"); }
      if (e.crystal > 0) e.crystal = Math.max(0, e.crystal - dt);
    },
    filter(c, e, dmg) {
      if (e.crystal <= 0) return dmg;
      // swallowed, not avoided -- it comes back
      e.stored = (e.stored || 0) + dmg;
      c.floats.push({ id: rid(), x: e.x, val: dmg, crit: false, color: "#3FA7FF", born: Date.now(), blocked: true });
      return 0;
    },
    onLand(c, e) {
      if (!e.stored) return;
      // capped, so a long channel into the crystal cannot one-shot the hero
      const back = damageHero(c, enemyAbilityDamageV381(Math.min(Math.floor(c.heroMaxHP * 0.30), Math.floor(e.stored * 0.6))));
      e.stored = 0;
      addShake(c, 6);
      c.floats.push({ id: rid(), x: c.heroX, val: back, crit: true, color: "#3FA7FF", born: Date.now() });
      if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
    },
    state(e) { return e.crystal > 0 ? "CRISTAL" : (e.stored ? "CHARGÉ" : ""); },
  },
  // crystal spikes erupting from its hide: crit it and they come back at you
  eclats: {
    label: "Éclats", c: "#B15CF6",
    tick(c, e, dt) { if (e.shardCd > 0) e.shardCd = Math.max(0, e.shardCd - dt); },
    filter(c, e, dmg, src, crit) {
      if (!crit || e.shardCd > 0 || !e.alive) return dmg;
      e.shardCd = 3;                       // so a high-crit build is not simply deleted
      const each = enemyAbilityDamageV381(c.heroMaxHP * 0.04);
      for (let k = 0; k < 3; k++) {
        c.projs.push({ id: rid(), x: e.x - 10, toX: c.heroX, color: "#B15CF6", kind: "magic", life: 0.35 });
        scheduleHit(c, 0.15 + k * 0.09, () => {
          if (c.status !== "fight") return;
          const dealt = damageHero(c, each);
          c.heroHit = 0.2;
          c.floats.push({ id: rid(), x: c.heroX, val: dealt, crit: false, color: "#B15CF6", born: Date.now() });
          if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
        });
      }
      return dmg;
    },
    state(e) { return e.shardCd > 0 ? "ÉCLATS" : ""; },
  },
  // hooded, mid-lunge, wrapped in shadow flame: it disappears and comes back on you
  ombre: {
    label: "Pas d'ombre", c: "#B15CF6",
    tick(c, e, dt) {
      e.abilCd = (e.abilCd == null ? 2 : e.abilCd) - dt;
      if (e.abilCd <= 0 && !(e.vanish > 0)) {
        e.abilCd = 12; e.vanish = 1.5;
        addBurst(c, "hit", e.x, "#B15CF6");
      }
      if (e.vanish > 0) {
        e.vanish = Math.max(0, e.vanish - dt);
        if (e.vanish === 0) {
          // reappears on top of the hero, whatever the range was
          e.x = c.heroX + 40;
          e.nextCrit = true;
          e.atkCd = 0.15;
          addBurst(c, "crit", e.x, "#B15CF6");
          addShake(c, 4);
        }
      }
    },
    filter(c, e, dmg) { return e.vanish > 0 ? 0 : dmg; },
    state(e) { return e.vanish > 0 ? "OMBRE" : (e.nextCrit ? "EMBUSCADE" : ""); },
  },
  // lava armour, flaming greatsword: every blow leaves an ember
  /* ---------------- floor bosses: two mechanics each ----------------
     Bosses carry a list, so every one of these keeps its own cooldown field.
     Never reuse `abilCd` here -- that belongs to the elites, which only ever
     have one ability and would otherwise fight themselves for it. */

  // Chef Gobelin -- twin bloodied cleavers, bone armour, a chieftain's
  // war-feathers and trophy skulls. He fights with both blades, and a chieftain
  // does not fight alone. First boss of the climb, so these teach the idea:
  // something is winding up, and adds have to be dealt with.
  tranchant: {
    label: "Double tranchant", c: "#FF7A3D",
    tick(c, e, dt) {
      if (e.flurry > 0) e.flurry = Math.max(0, e.flurry - dt);
      e.flurryCd = (e.flurryCd == null ? 2.5 : e.flurryCd) - dt;
      if (e.flurryCd > 0) return;
      e.flurryCd = 9; e.flurry = 1.8;
      addBurst(c, "crit", e.x, "#FF7A3D");
      addShake(c, 4);
    },
    state(e) { return e.flurry > 0 ? "DOUBLE TRANCHANT" : ""; },
  },
  saignee: {
    label: "Saignée", c: "#FF5A5A",
    /* Both cleavers come away bloody in the art, and calling a warband made him
       read as a second Ogre Brute -- the Ogre already throws goblins. This is
       his own idea instead: every blow that lands opens another wound, and each
       wound makes the next blow bite deeper. Stop being hit for six seconds and
       they close. Distinct from the Seigneur's Braise, which ticks damage on a
       timer and is cleared by healing; these do no damage of their own, they
       just make his cleavers worse. */
    tick(c, e, dt) {
      if (!(e.bleedT > 0)) return;
      e.bleedT -= dt;
      if (e.bleedT <= 0) { e.bleedT = 0; e.bleed = 0; }
    },
    outgoing(c, e, dmg) { return Math.floor(dmg * (1 + 0.06 * (e.bleed || 0))); },
    onLand(c, e) {
      e.bleed = Math.min(5, (e.bleed || 0) + 1);
      e.bleedT = 6;
      c.floats.push({ id: rid(), x: c.heroX, val: 0, crit: false, color: "#FF5A5A",
        born: Date.now(), text: "SAIGNÉE ×" + e.bleed });
    },
    state(e) { return e.bleed ? "SAIGNÉE ×" + e.bleed : ""; },
  },

  // Ogre Brute -- a wall of muscle. He stamps you off your feet and throws a
  // goblin after you, and when he is nearly done he stops defending himself.
  pietinement: {
    label: "Piétinement", c: "#E8B44A",
    tick(c, e, dt) {
      // The first stomp lands half a second in, so the goblin is on the field
      // before the hero has closed the distance -- the fight opens on the
      // ogre's terms. Every stomp after that is on the usual 12 s cycle.
      e.stompCd = (e.stompCd == null ? 0.5 : e.stompCd) - dt;
      if (e.stompCd > 0) return;
      e.stompCd = 12;
      addShake(c, 9);
      addBurst(c, "crit", c.heroX, "#E8B44A");
      const hit = damageHero(c, enemyAbilityDamageV381(c.heroMaxHP * 0.08));
      c.floats.push({ id: rid(), x: c.heroX, val: hit, crit: true, color: "#E8B44A", born: Date.now() });
      // knocked back to the edge: melee has to walk the whole way in again,
      // which is the point -- a bow keeps firing, a dagger does not
      c.heroX = 24;
      if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; return; }
      const g = spawnMinion(c, e, "Gobelin", 0.10, 0.45, "#7ED321", 0, typeById("goblin"));
      g.small = false;
      g.x = Math.min(AW - 24, c.heroX + 90);      // thrown after him, not at the ogre
      c.enemies.push(g);
    },
    state(e) { return ""; },
  },
  dernierSouffle: {
    label: "Dernier souffle", c: "#FF5A5A",
    tick(c, e) {
      if (!e.lastBreath && e.hp <= e.maxHP * 0.25) {
        e.lastBreath = true;
        addShake(c, 6);
        addBurst(c, "crit", e.x, "#FF5A5A");
      }
    },
    outgoing(c, e, dmg) { return e.lastBreath ? dmg * 2 : dmg; },
    state(e) { return e.lastBreath ? "DERNIER SOUFFLE" : ""; },
  },

  // Squelette Geant -- a dead thing that should not be able to hold magic at
  // all, so it takes yours. Punishes casting a buff on cooldown, and punishes
  // stacking raw damage into a body made of bone spurs.
  absorption: {
    label: "Absorption", c: "#B15CF6",
    tick(c, e, dt) {
      if (e.stealCd > 0) e.stealCd = Math.max(0, e.stealCd - dt);
      if (e.stolen && Date.now() >= e.stolen.until) e.stolen = null;
    },
    filter(c, e, dmg) {
      // your Rempart, worn by him
      return (e.stolen && e.stolen.key === "rempart")
        ? Math.max(1, Math.floor(dmg * (1 - e.stolen.value / 100))) : dmg;
    },
    outgoing(c, e, dmg) {
      // your Force, swung at you
      return (e.stolen && e.stolen.key === "force")
        ? Math.floor(dmg * (1 + e.stolen.value / 100)) : dmg;
    },
    state(e) { return e.stolen ? "VOLÉ · " + e.stolen.label : ""; },
  },
  epines: {
    label: "Peau d'épines", c: "#CFE0FF",
    /* Physical blows only -- a skill or a damage-over-time passes straight
       through the spurs. And the critical part of a hit is not reflected: the
       spurs answer the swing, not how well it landed, so a crit is divided back
       down to what it would have been without one before the 5% is taken.
       Otherwise a crit build punished itself twice over. */
    filter(c, e, dmg, src, crit) {
      if (dmg <= 0 || src !== "weapon") return dmg;
      const mult = (D && D.critMult) || BASE.critMult;
      const physical = crit && mult > 1 ? dmg / mult : dmg;
      const back = damageHero(c, enemyAbilityDamageV381(physical * 0.05));
      c.floats.push({ id: rid(), x: c.heroX, val: back, crit: false, color: "#CFE0FF", born: Date.now() });
      if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
      return dmg;
    },
    state(e) { return "ÉPINES"; },
  },

  // Golem de Fer -- it does not chase you, it makes standing near it expensive
  // and then drags you there anyway. The two are built to combine.
  zoneBrulante: {
    label: "Zone brûlante", c: "#FF7A3D",
    tick(c, e, dt) {
      if (e.x - c.heroX > 62) { e._zone = 0; return; }
      e._zone = (e._zone || 0) + dt;
      if (e._zone < 1) return;
      e._zone = 0;
      const b = damageHero(c, enemyAbilityDamageV381(c.heroMaxHP * 0.02));
      c.floats.push({ id: rid(), x: c.heroX, val: b, crit: false, color: "#FF7A3D", born: Date.now() });
      if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
    },
    state(e) { return combat && e.x - combat.heroX <= 62 ? "ZONE" : ""; },
  },
  bouclier: {
    label: "Bouclier", c: "#8FEFF4",
    tick(c, e, dt) {
      if (e.shieldWind > 0) {
        e.shieldWind = Math.max(0, e.shieldWind - dt);
        if (e.shieldWind === 0) {
          e.shield = e.maxHP; e.shieldT = 8;
          addBurst(c, "crit", e.x, "#8FEFF4");
          addShake(c, 7);
        }
        return;
      }
      if (e.shield > 0) {
        // and it reels you in, onto the burning ground it is standing on
        c.heroX = Math.min(e.x - 30, c.heroX + 52 * dt);
        /* The shield has to end on its own as well as by breaking. Held open
           until broken, it pinned the hero in the burning zone for fifty
           seconds, and since that zone costs a share of his own maximum health,
           no amount of gear could out-scale it -- measured, floor 140 went from
           a 30.8s win to a loss at x1, x1.2 and x1.5 gear alike. Eight seconds
           makes it a phase: break it early and you stop burning early. */
        e.shieldT = Math.max(0, (e.shieldT == null ? 8 : e.shieldT) - dt);
        if (e.shieldT === 0) { e.shield = 0; e.shieldT = null; addBurst(c, "hit", e.x, "#8FEFF4"); }
        return;
      }
      e.shieldCd = (e.shieldCd == null ? 2 : e.shieldCd) - dt;
      if (e.shieldCd <= 0) { e.shieldCd = 26; e.shieldWind = 2; addBurst(c, "hit", e.x, "#8FEFF4"); }
    },
    filter(c, e, dmg) {
      if (!(e.shield > 0)) return dmg;
      const a = Math.min(e.shield, dmg);
      e.shield -= a;
      c.floats.push({ id: rid(), x: e.x, val: a, crit: false, color: "#8FEFF4", born: Date.now(), blocked: true });
      if (e.shield <= 0) { e.shield = 0; e.shieldT = null; addBurst(c, "death", e.x, "#8FEFF4"); }
      return dmg - a;
    },
    state(e) { return e.shieldWind > 0 ? "BOUCLIER…" : e.shield > 0 ? "BOUCLIER" : ""; },
  },

  // Dragon des Cendres -- the last of the five. A wind-up you must answer, a
  // phase that shuts melee out entirely, and a standing tax on your damage.
  souffle: {
    label: "Souffle balayant", c: "#FF7A3D",
    tick(c, e, dt) {
      if (e.breathWind > 0) {
        e.breathWind = Math.max(0, e.breathWind - dt);
        if (e.breathWind > 0) return;
        // two seconds of warning, then 40% of the hero's maximum, less whatever
        // he put up in the meantime -- Rempart or a heal is the answer
        const raw = Math.floor(c.heroMaxHP * 0.4);
        const d = damageHero(c, enemyAbilityDamageV381(raw * (1 - heroDmgRed(c) / 100)));
        c.heroHit = 0.3;
        addShake(c, 11);
        addBurst(c, "crit", c.heroX, "#FF7A3D");
        c.floats.push({ id: rid(), x: c.heroX, val: d, crit: true, color: "#FF7A3D", born: Date.now() });
        if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
        return;
      }
      e.breathCd = (e.breathCd == null ? 4 : e.breathCd) - dt;
      if (e.breathCd <= 0) {
        e.breathCd = 17; e.breathWind = 2;
        addBurst(c, "hit", e.x, "#FF7A3D");
        addShake(c, 4);
      }
    },
    state(e) { return e.breathWind > 0 ? "SOUFFLE…" : ""; },
  },
  envol: {
    label: "Envol", c: "#B15CF6",
    tick(c, e, dt) {
      if (e.flying > 0) {
        e.flying = Math.max(0, e.flying - dt);
        if (e.flying === 0) { addBurst(c, "hit", e.x, "#B15CF6"); addShake(c, 5); return; }
        e._fb = (e._fb || 0) + dt;
        if (e._fb < 0.85) return;
        e._fb = 0;
        c.projs.push({ id: rid(), x: e.x - 10, toX: c.heroX, color: "#FF7A3D", kind: "magic", life: 0.35 });
        const d = Math.max(1, Math.floor(e.dmg * 0.8 * (1 - heroDmgRed(c) / 100)));
        scheduleHit(c, HIT_DELAY_RANGED, () => {
          if (c.status !== "fight") return;
          const dealt = damageHero(c, d);
          c.heroHit = 0.22;
          c.floats.push({ id: rid(), x: c.heroX, val: dealt, crit: false, color: "#FF7A3D", born: Date.now() });
          if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
        });
        return;
      }
      e.flyCd = (e.flyCd == null ? 7 : e.flyCd) - dt;
      if (e.flyCd <= 0) {
        e.flyCd = 21; e.flying = 4;
        addBurst(c, "hit", e.x, "#B15CF6");
        addShake(c, 5);
      }
    },
    filter(c, e, dmg, src) {
      if (!(e.flying > 0)) return dmg;
      // Ranged weapons and skills keep full damage. Melee can still clip the Dragon
      // during Envol, but at only 30%, so the phase remains a meaningful disadvantage
      // without turning a melee build completely off for four seconds.
      if (src !== "weapon" || RANGED_IDS.indexOf(D.weapon) >= 0) return dmg;
      const glancing = Math.max(1, Math.floor(dmg * 0.30));
      c.floats.push({ id: rid(), x: e.x, val: glancing, crit: false, color: "#B15CF6",
        born: Date.now(), text: "ENVOL · 30%" });
      return glancing;
    },
    state(e) { return e.flying > 0 ? "ENVOL" : ""; },
  },
  intimidation: {
    label: "Intimidation", c: "#FF5A5A",
    tick(c, e, dt) {
      e.intimCd = (e.intimCd == null ? 3 : e.intimCd) - dt;
      if (e.intimCd > 0) return;
      e.intimCd = 18;
      fxAdd(c, "debuffs", { key: "intimide", value: 25, label: "Intimidation", dur: 8 }, Date.now());
      addBurst(c, "crit", c.heroX, "#FF5A5A");
      addShake(c, 5);
    },
    state(e) { return combat && fxVal(combat, "debuffs", "intimide") ? "INTIMIDATION" : ""; },
  },

  /* ---------------- raid bosses: three mechanics each ---------------- */

  // Titan des Abysses -- a mountain of dark stone veined with living blue
  // crystal, gold-banded and rune-marked. Plated, self-repairing, and it hits
  // the ground rather than you.
  carapace: {
    label: "Carapace de minerai", c: "#3FA7FF",
    tick(c, e, dt) {
      if (e.armor == null) e.armor = Math.floor(e.maxHP * 0.6);
      if (e.stagger > 0) e.stagger = Math.max(0, e.stagger - dt);
    },
    filter(c, e, dmg) {
      if (!(e.armor > 0)) return dmg;
      const through = Math.max(1, Math.floor(dmg * 0.3));
      const soaked = dmg - through;
      e.armor -= soaked;
      if (soaked > 0) {
        c.floats.push({ id: rid(), x: e.x, val: soaked, crit: false, color: "#3FA7FF",
          born: Date.now(), blocked: true });
      }
      // the plating comes off all at once, and it is reeling when it does
      if (e.armor <= 0) {
        e.armor = 0; e.stagger = 3;
        addBurst(c, "death", e.x, "#3FA7FF");
        addShake(c, 8);
      }
      return through;
    },
    state(e) { return e.stagger > 0 ? "BRISÉ" : e.armor > 0 ? "CARAPACE" : ""; },
  },
  regenCristal: {
    label: "Régénération cristalline", c: "#8FEFF4",
    tick(c, e, dt) {
      e.noHit = (e.noHit || 0) + dt;
      if (e.noHit < 2) return;               // only regrows in the quiet
      e._rg = (e._rg || 0) + dt;
      if (e._rg < 1) return;
      e._rg = 0;
      const h = Math.max(1, Math.floor(e.maxHP * 0.025));
      e.hp = Math.min(e.maxHP, e.hp + h);
      c.floats.push({ id: rid(), x: e.x, val: h, crit: false, color: "#8FEFF4",
        born: Date.now(), heal: true });
    },
    filter(c, e, dmg) { e.noHit = 0; return dmg; },
    state(e) { return (e.noHit || 0) >= 2 ? "RÉGÉNÈRE" : ""; },
  },
  sismique: {
    label: "Onde sismique", c: "#E8B44A",
    // Once per fight, and only when it is hurt: the Titan puts both fists
    // through the floor below 40% health. Two seconds of warning, then the hero
    // is thrown to the edge and left flat on his back.
    tick(c, e, dt) {
      if (e.quakeWind > 0) {
        e.quakeWind = Math.max(0, e.quakeWind - dt);
        if (e.quakeWind > 0) return;
        const d = damageHero(c, enemyAbilityDamageV381(c.heroMaxHP * 0.25 * (1 - heroDmgRed(c) / 100)));
        c.heroHit = 0.3;
        c.heroX = 24;
        c.heroStun = 2;
        addShake(c, 14);
        addBurst(c, "crit", c.heroX, "#E8B44A");
        c.floats.push({ id: rid(), x: c.heroX, val: d, crit: true, color: "#E8B44A", born: Date.now() });
        c.floats.push({ id: rid(), x: c.heroX, val: 0, crit: false, color: "#E8B44A",
          born: Date.now() + 1, text: "ÉTOURDI" });
        if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
        return;
      }
      if (e.quaked || e.hp > e.maxHP * 0.4) return;
      e.quaked = true; e.quakeWind = 2;
      addBurst(c, "hit", e.x, "#E8B44A");
      addShake(c, 5);
    },
    state(e) {
      return e.quakeWind > 0 ? "SÉISME…" : combat && combat.heroStun > 0 ? "ÉTOURDI" : "";
    },
  },

  // Dragon Ancestral -- purple and molten gold, caught mid-breath. It burns you
  // in a sustained stream, beats you back with its wings, and being the boss of
  // the gold raid, it takes what you came for.
  souffleLave: {
    label: "Souffle de lave", c: "#FF7A3D",
    tick(c, e, dt) {
      if (e.channel > 0) {
        e.channel = Math.max(0, e.channel - dt);
        e._ch = (e._ch || 0) + dt;
        if (e._ch < 0.5) return;
        e._ch = 0;
        const d = damageHero(c, enemyAbilityDamageV381(c.heroMaxHP * 0.07 * (1 - heroDmgRed(c) / 100)));
        c.heroHit = 0.2;
        c.projs.push({ id: rid(), x: e.x - 10, toX: c.heroX, color: "#FF7A3D", kind: "magic", life: 0.3 });
        c.floats.push({ id: rid(), x: c.heroX, val: d, crit: false, color: "#FF7A3D", born: Date.now() });
        if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
        return;
      }
      e.chanCd = (e.chanCd == null ? 1.5 : e.chanCd) - dt;
      if (e.chanCd <= 0) {
        e.chanCd = 16; e.channel = 3;
        addBurst(c, "hit", e.x, "#FF7A3D");
      }
    },
    state(e) { return e.channel > 0 ? "SOUFFLE" : ""; },
  },
  fee: {
    label: "Fée gardienne", c: "#8FEFF4",
    /* A single small attendant flies with the Dragon and keeps re-shielding it.
       She stands in front of him, so the hero's auto-target finds her first:
       the fight opens by chewing through her while the Dragon works on you.
       Kill her and the shields stop for good -- that is the reward for reading
       the fight rather than hitting the biggest health bar. */
    tick(c, e, dt) {
      const fay = c.enemies.find((x) => x.alive && x.minionOf === e.id);
      if (!e._fay) {
        e._fay = true;
        const f = spawnMinion(c, e, "Fée", 0.15, 0, "#8FEFF4", 46, FAIRY_TYPE);
        c.enemies.push(f);
        return;
      }
      if (!fay) return;                       // she is gone; so is the warding
      e.wardCd = (e.wardCd == null ? 1.5 : e.wardCd) - dt;
      if (e.wardCd > 0) return;
      e.wardCd = 5;
      const cap = Math.floor(e.maxHP * 0.5);
      e.ward = Math.min(cap, (e.ward || 0) + Math.floor(e.maxHP * 0.18));
      addBurst(c, "hit", e.x, "#8FEFF4");
      c.floats.push({ id: rid(), x: fay.x, val: 0, crit: false, color: "#8FEFF4",
        born: Date.now(), text: "BOUCLIER" });
    },
    filter(c, e, dmg) {
      if (!(e.ward > 0)) return dmg;
      const a = Math.min(e.ward, dmg);
      e.ward -= a;
      c.floats.push({ id: rid(), x: e.x, val: a, crit: false, color: "#8FEFF4",
        born: Date.now(), blocked: true });
      if (e.ward <= 0) { e.ward = 0; addBurst(c, "death", e.x, "#8FEFF4"); }
      return dmg - a;
    },
    state(e) {
      if (e.ward > 0) return "BOUCLIER " + Math.round(e.ward / e.maxHP * 100) + "%";
      return combat && combat.enemies.some((x) => x.alive && x.minionOf === e.id) ? "FÉE" : "";
    },
  },
  ailesCendre: {
    label: "Ailes de cendre", c: "#CFCFCF",
    tick(c, e, dt) {
      e.wingCd = (e.wingCd == null ? 2.5 : e.wingCd) - dt;
      if (e.wingCd > 0) return;
      e.wingCd = 17;
      c.heroX = 24;
      fxAdd(c, "debuffs", { key: "cendre", value: 30, label: "Cendres", dur: 6 }, Date.now());
      addShake(c, 7);
      addBurst(c, "hit", c.heroX, "#CFCFCF");
    },
    state() { return combat && fxVal(combat, "debuffs", "cendre") ? "CENDRES" : ""; },
  },

  // Lord Demoniaque -- black and gold armour wreathed in fire, a burning
  // greatsword in one hand and a fireball hanging in the other. Boss of the
  // skill raid, so he goes after your skills.
  sceau: {
    label: "Sceau de silence", c: "#B15CF6",
    tick(c, e, dt) {
      e.sealCd = (e.sealCd == null ? 1.5 : e.sealCd) - dt;
      if (e.sealCd > 0) return;
      e.sealCd = 15;
      const live = S.skillSlots.slice(0, skillSlotCount(S))
        .filter((sid) => sid && S.skills[sid] && !skillSealed(c, sid));
      if (!live.length) return;
      const sid = live[Math.floor(Math.random() * live.length)];
      c.sealed = c.sealed || {};
      c.sealed[sid] = Date.now() + 8000;
      const def = SKILL_BY_ID[sid];
      addBurst(c, "crit", c.heroX, "#B15CF6");
      c.floats.push({ id: rid(), x: c.heroX, val: 0, crit: false, color: "#B15CF6",
        born: Date.now(), text: "SCELLÉ · " + (def ? def.name : sid) });
    },
    state(c2) {
      if (!combat || !combat.sealed) return "";
      const n = Object.keys(combat.sealed).filter((k) => skillSealed(combat, k)).length;
      return n ? "SCEAU " + n : "";
    },
  },
  lameArdente: {
    label: "Lame ardente", c: "#FF7A3D",
    // the greatsword: every fourth swing is the one that matters
    outgoing(c, e, dmg) {
      e.swings = (e.swings || 0) + 1;
      if ((e.swings + 2) % 4 !== 0) return dmg;
      e.blazing = 0.5;
      addShake(c, 8);
      addBurst(c, "crit", e.x, "#FF7A3D");
      return dmg * 3;
    },
    tick(c, e, dt) { if (e.blazing > 0) e.blazing = Math.max(0, e.blazing - dt); },
    state(e) { return e.blazing > 0 ? "LAME ARDENTE" : ""; },
  },
  orbeInfernal: {
    label: "Orbe infernal", c: "#FF5A5A",
    tick(c, e, dt) {
      if (e.orbWind > 0) {
        e.orbWind = Math.max(0, e.orbWind - dt);
        if (e.orbWind > 0) return;
        // it detonates where he stands: the closer you are, the worse it is
        const dist = Math.max(0, e.x - c.heroX);
        const near = Math.max(0, Math.min(1, 1 - dist / 220));
        const d = damageHero(c, enemyAbilityDamageV381(c.heroMaxHP * (0.05 + 0.25 * near) * (1 - heroDmgRed(c) / 100)));
        c.heroHit = 0.3;
        addShake(c, 10);
        addBurst(c, "crit", c.heroX, "#FF5A5A");
        c.floats.push({ id: rid(), x: c.heroX, val: d, crit: near > 0.5, color: "#FF5A5A", born: Date.now() });
        if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
        return;
      }
      e.orbCd = (e.orbCd == null ? 2 : e.orbCd) - dt;
      if (e.orbCd <= 0) {
        e.orbCd = 14; e.orbWind = 1.5;
        c.projs.push({ id: rid(), x: e.x - 10, toX: e.x - 10, color: "#FF5A5A", kind: "magic", life: 1.5 });
        addBurst(c, "hit", e.x, "#FF5A5A");
      }
    },
    state(e) { return e.orbWind > 0 ? "ORBE…" : ""; },
  },

  // Bete Corrompue -- a wolf wrapped in violet flame, armoured at the shoulder,
  // trailing shards. Boss of the familiar raid, so it turns yours.
  corruption: {
    label: "Corruption", c: "#B15CF6",
    tick(c, e, dt) {
      if (c.petCorrupt > 0) {
        c.petCorrupt = Math.max(0, c.petCorrupt - dt);
        if (!S.activePetId) return;
        e._claw = (e._claw || 0) + dt;
        if (e._claw < 1) return;
        e._claw = 0;
        // your own familiar, clawing at you
        const d = damageHero(c, enemyAbilityDamageV381(c.heroMaxHP * 0.03));
        c.floats.push({ id: rid(), x: c.heroX, val: d, crit: false, color: "#B15CF6", born: Date.now() });
        if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
        return;
      }
      e.corrCd = (e.corrCd == null ? 1.5 : e.corrCd) - dt;
      if (e.corrCd <= 0) {
        e.corrCd = 18; c.petCorrupt = 10;
        addBurst(c, "crit", c.heroX, "#B15CF6");
        c.floats.push({ id: rid(), x: c.heroX, val: 0, crit: false, color: "#B15CF6",
          born: Date.now(), text: S.activePetId ? "FAMILIER CORROMPU" : "CORRUPTION" });
      }
    },
    state() { return combat && combat.petCorrupt > 0 ? "CORRUPTION" : ""; },
  },
  bond: {
    label: "Bond", c: "#B15CF6",
    tick(c, e, dt) {
      if (e.leapWind > 0) {
        e.leapWind = Math.max(0, e.leapWind - dt);
        if (e.leapWind > 0) return;
        e.x = c.heroX + 34;                       // lands on top of him
        const d = damageHero(c, enemyAbilityDamageV381(c.heroMaxHP * 0.18 * (1 - heroDmgRed(c) / 100)));
        c.heroHit = 0.3;
        addShake(c, 10);
        addBurst(c, "crit", e.x, "#B15CF6");
        c.floats.push({ id: rid(), x: c.heroX, val: d, crit: true, color: "#B15CF6", born: Date.now() });
        if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
        return;
      }
      e.leapCd = (e.leapCd == null ? 1.5 : e.leapCd) - dt;
      if (e.leapCd <= 0) { e.leapCd = 13; e.leapWind = 1.2; addBurst(c, "hit", e.x, "#B15CF6"); }
    },
    state(e) { return e.leapWind > 0 ? "BOND…" : ""; },
  },
  meute: {
    label: "Meute d'ombres", c: "#9B5CF6",
    tick(c, e, dt) {
      const mine = c.enemies.filter((x) => x.alive && x.minionOf === e.id);
      e.packCd = (e.packCd == null ? 1.5 : e.packCd) - dt;
      if (e.packCd > 0 || mine.length >= 3) return;
      e.packCd = 16;
      if (e.hp <= e.maxHP * 0.2) return;
      for (let k = mine.length; k < 3; k++) {
        // thin and fast, not another health bar: they are a burst, not a siege
        const w = spawnMinion(c, e, "Ombre", 0.05, 0.30, "#9B5CF6", 30 + k * 26);
        w.atkCd = 0.3;
        c.enemies.push(w);
      }
      addBurst(c, "hit", e.x, "#9B5CF6");
    },
    state() { return ""; },
  },

  // Souverain du Vide -- a robed thing of tentacles and open eyes, crowned and
  // masked, orbited by its own stare. Boss of the evolution raid, so it evolves
  // while you fight it.
  mutation: {
    label: "Mutation", c: "#8FEFF4",
    tick(c, e) {
      const want = Math.min(3, Math.floor((1 - e.hp / e.maxHP) / 0.25));
      while ((e.mutations || 0) < want) {
        e.mutations = (e.mutations || 0) + 1;
        addBurst(c, "crit", e.x, "#8FEFF4");
        addShake(c, 9);
        c.floats.push({ id: rid(), x: e.x, val: 0, crit: false, color: "#8FEFF4",
          born: Date.now(), text: MUTATION_LABEL[e.mutations - 1] });
      }
    },
    filter(c, e, dmg, src) {
      if ((e.mutations || 0) >= 2) dmg = Math.max(1, Math.floor(dmg * 0.65));
      if ((e.mutations || 0) >= 3 && dmg > 0 && src !== "dot") {
        const back = damageHero(c, enemyAbilityDamageV381(dmg * 0.3));
        c.floats.push({ id: rid(), x: c.heroX, val: back, crit: false, color: "#8FEFF4", born: Date.now() });
        if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
      }
      return dmg;
    },
    state(e) { return e.mutations ? "MUTATION " + e.mutations + "/3" : ""; },
  },
  regard: {
    label: "Regard du vide", c: "#B15CF6",
    tick(c, e, dt) {
      if (e.gaze > 0) { e.gaze = Math.max(0, e.gaze - dt); return; }
      e.gazeCd = (e.gazeCd == null ? 2 : e.gazeCd) - dt;
      if (e.gazeCd > 0) return;
      e.gazeCd = 16; e.gaze = 4;
      addBurst(c, "crit", e.x, "#B15CF6");
      addShake(c, 5);
      c.floats.push({ id: rid(), x: c.heroX, val: 0, crit: false, color: "#B15CF6",
        born: Date.now(), text: "REGARD DU VIDE" });
    },
    state(e) { return e.gaze > 0 ? "REGARD" : ""; },
  },
  etreinte: {
    label: "Étreinte des tentacules", c: "#8FEFF4",
    tick(c, e, dt) {
      if (e.grip > 0) {
        e.grip = Math.max(0, e.grip - dt);
        // held against it: dragged in and unable to act
        c.heroX = Math.max(24, Math.min(AW - 40, e.x - 34));
        c.heroStun = Math.max(c.heroStun || 0, 0.12);
        e._grip = (e._grip || 0) + dt;
        if (e._grip < 0.5) return;
        e._grip = 0;
        const d = damageHero(c, enemyAbilityDamageV381(c.heroMaxHP * 0.04 * (1 - heroDmgRed(c) / 100)));
        c.heroHit = 0.2;
        c.floats.push({ id: rid(), x: c.heroX, val: d, crit: false, color: "#8FEFF4", born: Date.now() });
        if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
        return;
      }
      e.gripCd = (e.gripCd == null ? 3 : e.gripCd) - dt;
      if (e.gripCd <= 0) {
        e.gripCd = 15; e.grip = 2;
        addBurst(c, "hit", c.heroX, "#8FEFF4");
        addShake(c, 6);
      }
    },
    state(e) { return e.grip > 0 ? "ÉTREINTE" : ""; },
  },

  braise: {
    label: "Braise", c: "#FF7A3D",
    tick(c, e, dt) { if (e.emberCd > 0) e.emberCd = Math.max(0, e.emberCd - dt); },
    onLand(c) { c.burn = Math.min(6, (c.burn || 0) + 1); },
    // It only stacked embers with its own swings, so at floors 15 and 60 it died
    // first and the mechanic was never once seen. The armour is molten: striking
    // it burns you too, which fires from the opening exchange.
    filter(c, e, dmg, src) {
      if (src === "weapon" && !(e.emberCd > 0)) {
        e.emberCd = 1.5;
        c.burn = Math.min(6, (c.burn || 0) + 1);
        addBurst(c, "hit", c.heroX, "#FF7A3D");
      }
      return dmg;
    },
    state(e) { return e.emberCd > 0 ? "BRAISE" : ""; },
  },
};
/* An elite carries one ability, a boss carries several, so everything reads a
   list. `abil` stays for the elites rather than rewriting eight definitions. */
function abilitiesOf(e) {
  if (!e) return [];
  const ids = e.abils || (e.abil ? [e.abil] : []);
  return ids.map((id) => ELITE_ABIL[id]).filter(Boolean);
}
/* A minion is its parent drawn small: the Chaman's spirits look like the Chaman,
   the Abyssal's orbs like the Abyssal, so neither needs new art. hpFrac and
   dmgFrac are shares of the parent, and dmgFrac 0 means it never attacks.
   `ahead` places it that far in front of its summoner: they screen it, and
   spreading them out is the whole point -- offsets behind it all collapsed onto
   the arena's right-hand clamp and stacked into one sprite. */
function spawnMinion(c, owner, label, hpFrac, dmgFrac, tint, ahead, typeOverride) {
  const m = makeEnemy(c.ctx === "raid" ? "raid" : "campaign", {
    type: typeOverride || owner.type, name: owner.name, tier: owner.tier,
    floor: c.floor, raidId: c.raidId, raidLevel: c.raidLevel,
    x: Math.max(c.heroX + 58, Math.min(AW - 24, owner.x - ahead)),
  });
  m.hp = m.maxHP = Math.max(1, Math.floor(owner.maxHP * hpFrac));
  m.dmg = Math.max(0, Math.floor(owner.dmg * dmgFrac));
  m.name = label;
  m.minionOf = owner.id;
  m.small = true;
  m.tint = tint;
  m.abil = null;                 // a minion never carries the parent's ability
  m.ranged = dmgFrac > 0 && !!owner.ranged;
  return m;
}
/* Spirits and orbs are held together by their summoner: when it falls, so do
   they. Without this a fight could stall on a minion the player cannot reach. */
function cullMinions(c) {
  if (!c || !c.enemies) return;
  c.enemies.forEach((m) => {
    if (m.minionOf && m.alive && !c.enemies.some((o) => o.id === m.minionOf && o.alive)) {
      m.alive = false; m.hp = 0;
      addBurst(c, "death", m.x, m.tint || "#B15CF6");
    }
  });
}
function campaignBossStatMul(floor) {
  // La rareté du Boss reste visuelle et thématique, mais ne provoque plus de
  // saut brutal de statistiques. Boss 10 à 100 suivent une échelle régulière.
  const bossNo = Math.max(1, Math.min(10, Math.floor((Number(floor) || 10) / RULES.BOSS_EVERY)));
  return 1 + 0.06 * (bossNo - 1);
}

function makeEnemy(mode, opts) {
  const t = opts.type;
  const tierKey = opts.tier || (mode === "campaign" ? enemyTierFor(opts.floor) : "RARE");
  const tier = ENEMY_TIERS[tierKey] || ENEMY_TIERS.COMMUN;
  let hp, dmg;
  if (mode === "campaign") {
    const mulH = opts.boss ? (opts.floor === 40 ? 5.1 : 6) : opts.elite ? 2.3 : 1;
    const mulD = opts.boss ? (opts.floor === 40 ? 1.7 : 1.8) : opts.elite ? 1.4 : 1;
    const statMul = opts.boss ? campaignBossStatMul(opts.floor) : tier.mul;
    // Le Chef Gobelin est le premier checkpoint majeur : -20 % PV et dégâts.
    // noFastback est utilisé par le Méga-Boss construit depuis ce Boss, ce qui
    // garantit que Méga 1 conserve sa puissance de référence et son ×10.
    const firstBossMul = opts.boss && opts.floor === 10 && !opts.noFastback ? 0.80 : 1;
    hp = Math.floor(enemyHP(opts.floor) * t.hpMul * mulH * statMul * firstBossMul);
    dmg = Math.floor(enemyDamage(opts.floor) * t.dmgMul * mulD * statMul * firstBossMul);
    // Campaign difficulty is fixed by floor and enemy identity, never by player gear.
  } else {
    hp = Math.floor(raidEnemyHP(opts.raidId, opts.raidLevel) * t.hpMul);
    dmg = Math.floor(raidEnemyDamage(opts.raidId, opts.raidLevel) * t.dmgMul);
  }
  preloadFrames(t.img);
  return {
    id: rid(), type: t, x: opts.x, hp, maxHP: hp, dmg, abil: opts.abil || null,
    abils: opts.abils || null,
    tier: tierKey, name: opts.name || t.name,
    ranged: t.ranged, boss: !!opts.boss, elite: !!opts.elite, alive: true,
    atkCd: 0.6 + Math.random() * 1.0, hitFlash: 0, attacking: 0,
    speedVar: 0.8 + Math.random() * 0.4, phase: Math.random() * Math.PI * 2,
  };
}

function campaignWaveCount(floor) {
  // Boss = combat unique. Élite = une vague normale puis l’Élite. Les étages
  // standards conservent les 3 vagues historiques.
  if (isBoss(floor)) return 1;
  if (isElite(floor)) return 2;
  return RULES.STEPS_PER_FLOOR;
}
function spawnCampaign(s) {
  const floor = s.floor, step = s.step;
  const boss = isBoss(floor);
  const elite = !boss && isElite(floor) && step === campaignWaveCount(floor);
  const count = (boss || elite) ? 1 : enemyCount(floor, step);
  const dv = computeDerived(s);
  const enemies = [];
  const bossDef = boss ? bossFor(floor) : null;
  const eliteDef = elite ? eliteFor(floor) : null;
  for (let i = 0; i < count; i++) {
    let type, name, tier;
    if (boss) {
      type = Object.assign({}, ENEMY_TYPES[1], { id: bossDef.id, name: bossDef.name, img: bossDef.img,
        ranged: !!bossDef.ranged, proj: bossDef.proj || "magic" });
      name = bossDef.name; tier = bossDef.tier;
    } else if (elite) {
      const base = typeById(eliteDef.base);
      // the base lends its numbers; how the elite fights is its own business
      type = Object.assign({}, base, { id: eliteDef.id, name: eliteDef.name,
        img: eliteDef.img || base.img, ranged: !!eliteDef.ranged, proj: eliteDef.proj || "arrow" });
      name = eliteDef.name; tier = eliteDef.tier;
    } else {
      type = ENEMY_TYPES[Math.floor(Math.random() * ENEMY_TYPES.length)];
      name = type.name; tier = enemyTierFor(floor);
    }
    enemies.push(makeEnemy("campaign", { type, name, tier, floor, elite, boss,
      abils: boss && bossDef ? bossDef.abils : null,
      abil: elite && eliteDef ? eliteDef.ability : null, x: AW - 46 - i * 44 }));
  }
  const bg = ENV_KEYS[Math.floor((floor - 1) / 10) % ENV_KEYS.length];
  return {
    ctx: "campaign", floor, step, elite, boss, enemies, pending: 0, startAt: Date.now(),
    heroX: HERO_START, heroHP: dv.maxHP, heroMaxHP: dv.maxHP, heroAtkCd: 0.6,
    heroAttacking: 0, heroHit: 0, skillCds: {}, skillCdMax: {}, buffs: {}, debuffs: {}, skillFxs: [], floats: [], projs: [],
    bg, status: "fight",
  };
}

function spawnRaidWave(raidId, level) {
  if (raidId === "or") {
    const t = ENEMY_TYPES[Math.floor(Math.random() * ENEMY_TYPES.length)];
    return { enemies: [makeEnemy("raid", { type: t, raidId, raidLevel: level, x: AW - 60 })], pending: 4 };
  }
  if (raidId === "minerai") {
    const rb2 = RAID_BOSSES[raidId];
    const t = Object.assign({}, ENEMY_TYPES[1], { id: "boss", name: rb2.name,
      img: rb2.img || "boss_golem", ranged: !!rb2.ranged, proj: rb2.proj || "magic" });
    return { enemies: [makeEnemy("raid", { type: t, name: rb2.name, tier: rb2.tier,
      abils: rb2.abils, raidId, raidLevel: level, x: AW - 60, boss: true })], pending: 0 };
  }
  const n = raidEnemyCount(raidId, level);
  const rb3 = RAID_BOSSES[raidId];
  const enemies = [];
  for (let i = 0; i < n; i++) {
    // the lead enemy of the wave is the raid's named boss; the rest are escorts
    if (i === 0 && rb3) {
      const bt = Object.assign({}, ENEMY_TYPES[1],
        { id: "raidboss", name: rb3.name, img: rb3.img, ranged: !!rb3.ranged, proj: rb3.proj || "magic" });
      enemies.push(makeEnemy("raid", { type: bt, name: rb3.name, tier: rb3.tier,
        abils: rb3.abils, raidId, raidLevel: level, x: AW - 50, boss: true }));
      continue;
    }
    const t = ENEMY_TYPES[Math.floor(Math.random() * ENEMY_TYPES.length)];
    enemies.push(makeEnemy("raid", { type: t, raidId, raidLevel: level, x: AW - 50 - i * 44 }));
  }
  return { enemies, pending: 0 };
}

function startCampaign() {
  const pending = Number(S.pendingBossFloor || 0);
  if (pending && S.floor >= pending) update((st) => { st.floor = Math.max(1, pending - 1); st.step = 1; });
  combat = spawnCampaign(S);
}
function retryPendingBoss() {
  const floor = Number(S.pendingBossFloor || 0);
  if (!floor || floor !== S.floor + 1 || !isBoss(floor) || (S.bossClears && S.bossClears[String(floor)])) return false;
  update((s) => { s.floor = floor; s.step = 1; });
  combat = spawnCampaign(S);
  return true;
}

/* V498 · La progression Méga est une vraie échelle séquentielle.
   Une fois le mode déverrouillé, le niveau suivant dépend uniquement des
   Méga-Boss déjà vaincus : niveau 10 = 10e combat, donc disponible après
   les 9 premiers. Les Boss Campagne restent des références de puissance,
   jamais des verrous supplémentaires. */
function megaMaxLevel() {
  const maxCampaignFloor = Math.max(10, Number(window.__srCampaignMaxFloor) || 800);
  return Math.max(1, Math.floor(maxCampaignFloor / 10));
}
function megaContiguousClears(s) {
  const claimed = (s && s.megaBossClears) || {};
  const max = megaMaxLevel();
  let level = 0;
  while (level < max && claimed[String((level + 1) * 10)]) level++;
  return level;
}
function nextMegaBossFloor(s) {
  if (!megaRaidUnlocked(s)) return null;
  const nextLevel = megaContiguousClears(s) + 1;
  return nextLevel <= megaMaxLevel() ? nextLevel * 10 : null;
}
function megaBossFloors(s) {
  if (!megaRaidUnlocked(s)) return [];
  const claimed = (s && s.megaBossClears) || {};
  const next = nextMegaBossFloor(s);
  const visibleThrough = next ? megaLevelForFloor(next) : megaMaxLevel();
  const floors = [];
  for (let level = 1; level <= visibleThrough; level++) floors.push(level * 10);
  /* Preserve replay access/visibility for any legitimate legacy clear that
     sits above a gap, without letting it skip the sequential unlock chain. */
  Object.keys(claimed).forEach((k) => {
    const floor = parseInt(k, 10);
    if (claimed[k] && Number.isFinite(floor) && isBoss(floor) &&
        floor <= megaMaxLevel() * 10 && !floors.includes(floor)) floors.push(floor);
  });
  return floors.sort((a, b) => a - b);
}
/* Build from the exact campaign Boss path, then multiply its two combat power
   axes. noFastback is deliberate: a Mega-Boss is a fresh challenge even when
   its normal counterpart sits below the current campaign record. */
function makeMegaBossEnemy(floor) {
  const def = bossFor(floor);
  const type = Object.assign({}, ENEMY_TYPES[1], { id: "mega_" + def.id,
    name: "Méga-" + def.name, img: def.img, ranged: !!def.ranged,
    proj: def.proj || "magic" });
  const enemy = makeEnemy("campaign", { type, name: type.name, tier: def.tier,
    floor, boss: true, abils: def.abils, noFastback: true, x: AW - 60 });
  enemy.hp = enemy.maxHP = Math.max(1, Math.floor(enemy.maxHP * 10));
  enemy.dmg = Math.max(1, Math.floor(enemy.dmg * 10));
  /* V480 invariant: every Mega stage is one Boss, never an Elite. */
  enemy.boss = true;
  enemy.elite = false;
  enemy.mega = true;
  return enemy;
}

function startMegaBoss(floor, onEnd) {
  floor = parseInt(floor, 10);
  const key = String(floor);
  const claimed = !!(S.megaBossClears && S.megaBossClears[key]);
  if (!megaRaidUnlocked(S) || !Number.isFinite(floor) || !isBoss(floor) ||
      (!claimed && floor !== nextMegaBossFloor(S))) return false;
  flushRewards();
  const enemy = makeMegaBossEnemy(floor);
  const dv = D;
  combat = {
    ctx: "mega", megaFloor: floor, floor, step: 1, startAt: Date.now(),
    elite: false, boss: true, enemies: [enemy], pending: 0,
    heroX: HERO_START, heroHP: dv.maxHP, heroMaxHP: dv.maxHP, heroAtkCd: 0.6,
    heroAttacking: 0, heroHit: 0, skillCds: {}, skillCdMax: {}, buffs: {}, debuffs: {},
    skillFxs: [], floats: [], projs: [],
    bg: ENV_KEYS[Math.floor((floor - 1) / 10) % ENV_KEYS.length], status: "fight",
    onEnd: (won) => {
      let result = { floor, won, firstClear: false, apples: 0, accel: null };
      if (won) {
        update((st) => {
          st.megaBossClears = st.megaBossClears || {};
          if (!st.megaBossClears[key]) {
            const apples = megaAppleFirstClearReward(floor, st);
            const accel = megaAccelReward(floor);
            st.megaBossClears[key] = true;
            st.apples = (st.apples || 0) + apples;
            if (accel) grantRunesGO130(st,accel.key,accel.qty);
            result = { floor, won: true, firstClear: true, apples, accel };
          }
        });
      }
      if (onEnd) onEnd(won, result);
    },
  };
  return true;
}

/* GO117: reward-free boss rehearsal, same native enemy/combat engine.
   Explicitly separate from the paid raid settlement path. */
function raidPracticeAllowedGO117(state,id,level){
  return RAID_IDS.includes(id)&&Number.isInteger(level)&&level>=1&&level<=RULES.RAID_MAX_LEVEL&&
    !!state.raids[id]&&level<=state.raids[id].level&&raidCampaignReady(state,level);
}
/* GO126: once-per-duel manual mount ability. No campaign or paid raid effect. */
const MOUNT_ACTIVES_GO126=Object.freeze({
 charge:{name:"Assaut",desc:"Prochain coup d’arme au boss : +35 % pendant 5 s."},
 armor:{name:"Bastion",desc:"Prochain dégât reçu : −40 % pendant 5 s."},
 guard:{name:"Second souffle",desc:"Rend immédiatement la garde disponible, si elle recharge."}
});
function activateMountGO126(c,now){
 if(!c||!c.raidPracticeGO117||c.status!=="fight"||!c.mountGO122||c.mountActiveUsedGO126)return false;
 const role=c.mountGO122.role;
 if(!Object.prototype.hasOwnProperty.call(MOUNT_ACTIVES_GO126,role))return false;
 if(role==="guard"){
  if(now>=(c.practiceGuardReady||0)||now<(c.practiceGuardUntil||0))return false;
  c.practiceGuardReady=now;
 }else c.mountActiveUntilGO126=now+5000;
 c.mountActiveUsedGO126=true;
 return true;
}
function mountActiveHitGO126(c,role,amount,now){
 if(!c||!c.raidPracticeGO117||!c.mountGO122||c.mountGO122.role!==role||!c.mountActiveUsedGO126||!(amount>0)||now>=(c.mountActiveUntilGO126||0))return amount;
 c.mountActiveUntilGO126=0;
 return amount*(role==="charge"?1.35:role==="armor"?.6:1);
}

function raidPracticeGuardGO117(c,now){
  if(!c||!c.raidPracticeGO117||c.status!=="fight"||now<(c.practiceGuardReady||0))return false;
  c.practiceGuardUntil=now+3000;c.practiceGuardReady=now+12000*(1-(c.mountGO122&&c.mountGO122.role==='guard'?c.mountGO122.bonus/100:0));return true;
}
function raidPracticeDamageGO117(c,amount,now){
  return c&&c.raidPracticeGO117&&now<(c.practiceGuardUntil||0)?amount*.5:amount;
}
/* GO118: telegraphed specials only in the reward-free rehearsal.
   Simulation time drives warnings; a single impact per warning. */
const RAID_PRACTICE_SPECIAL_GO118=Object.freeze({
 or:{name:"Souffle de cendres",fraction:.23},
 minerai:{name:"Onde sismique",fraction:.28},
 competence:{name:"Déflagration runique",fraction:.25},
 familier:{name:"Charge corrompue",fraction:.24},
 evolution:{name:"Étreinte du Vide",fraction:.30}
});
function raidPracticeSpecialTickGO118(c,dt,now,impact){
 if(!c||!c.raidPracticeGO117||c.status!=="fight")return;
 const e=c.enemies.find(x=>x.alive&&x.boss);
 const cfg=RAID_PRACTICE_SPECIAL_GO118[c.raidId];
 if(!e||!cfg)return;
 const elapsed=Math.max(0,Math.min(.1,Number(dt)||0));
 const t=c.practiceSpecialGO118||(c.practiceSpecialGO118={wait:4,warning:0,phase:1,vulnerable:0,hits:0,guards:0});
 t.phase=e.hp<=e.maxHP*.5?2:1;
 t.vulnerable=Math.max(0,t.vulnerable-elapsed);
 if(t.warning>0){
  t.warning=Math.max(0,t.warning-elapsed);
  if(t.warning>0)return;
  const guarded=now<(c.practiceGuardUntil||0);
  t.hits++;
  if(guarded){t.guards++;t.vulnerable=4;}
  t.wait=t.phase===2?10:14;
  impact(cfg.fraction*(t.phase===2?1.2:1),guarded,cfg.name);
  return;
 }
 t.wait=Math.max(0,t.wait-elapsed);
 if(t.wait===0)t.warning=2.5;
}
function raidPracticeVulnerabilityGO118(c,e,dmg){
 return c&&c.raidPracticeGO117&&e&&e.boss&&c.practiceSpecialGO118&&c.practiceSpecialGO118.vulnerable>0?dmg*1.25:dmg;
}
function raidPracticeSpecialImpactGO118(c,now,fraction,guarded,name){
 const amount=c.heroMaxHP*fraction*(1-heroDmgRed(c)/100);
 const dealt=damageHero(c,amount);
 c.floats.push({id:rid(),x:c.heroX,val:dealt,crit:false,color:guarded?"#8FEFF4":"#FF6B6B",born:now,text:name});
 addShake(c,guarded?2:6);
 if(c.heroHP<=0){c.heroHP=0;c.status="lost";c.endAt=now+RULES.FIGHT_HOLD_MS;}
}

/* GO119: optional tactical contracts. Only actual rehearsal victories
   count. Bounded cosmetic history, no currency, item, XP or level grants. */
function raidContractPeriodGO119(now){
 const d=new Date(now),day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
 return {day,week:day-(d.getDay()+6)%7};
}
function raidContractViewGO119(raw,now){
 const p=raidContractPeriodGO119(now),r=raw&&typeof raw==="object"?raw:{};
 const validIds=a=>Array.isArray(a)?[...new Set(a.filter(id=>RAID_IDS.includes(id)))]:[];
 return {day:p.day,week:p.week,
  daily:r.day===p.day&&r.daily===true,
  dailyGuard:r.day===p.day&&r.dailyGuard===true,
  bosses:r.week===p.week?validIds(r.bosses):[],
  guards:r.week===p.week?Math.min(5,Math.max(0,Math.floor(Number(r.guards)||0))):0};
}
function raidContractRecordGO119(raw,fight,won,now){
 const next=raidContractViewGO119(raw,now);
 if(!won||!fight||fight.raidPracticeGO117!==true||!RAID_IDS.includes(fight.raidId))return null;
 const guards=Math.min(5,Math.max(0,Math.floor(Number(fight.practiceSpecialGO118&&fight.practiceSpecialGO118.guards)||0)));
 next.daily=true;if(guards>0)next.dailyGuard=true;
 if(!next.bosses.includes(fight.raidId))next.bosses.push(fight.raidId);
 next.guards=Math.min(5,next.guards+guards);
 return next;
}

function startRaidPracticeGO117(id,level,onEnd){
  if(!raidPracticeAllowedGO117(S,id,level)||!combat||combat.ctx!=="campaign"||combat.status!=="fight")return false;
  const rb=RAID_BOSSES[id],t=Object.assign({},ENEMY_TYPES[1],{id:"raidboss",name:rb.name,img:rb.img,ranged:!!rb.ranged,proj:rb.proj||"magic"});
  const enemy=makeEnemy("raid",{type:t,name:rb.name,tier:rb.tier,abils:rb.abils,raidId:id,raidLevel:level,x:AW-60,boss:true});
  // Flush pending legitimate campaign earnings before replacing its battle.
  flushRewards();
  const dv=D;
  const fight={ctx:"raid",raidId:id,raidLevel:level,raidPracticeGO117:true,mountGO122:mountSnapshotGO122(S),floor:level,step:1,startAt:Date.now(),elite:false,boss:true,
    enemies:[enemy],pending:0,heroX:HERO_START,heroHP:dv.maxHP,heroMaxHP:dv.maxHP,heroAtkCd:.6,
    heroAttacking:0,heroHit:0,skillCds:{},skillCdMax:{},buffs:{},debuffs:{},skillFxs:[],floats:[],projs:[],
    bg:id==="minerai"?"env_ice":id==="or"?"env_dragon":id==="competence"?"env_celestial":"env_forest",status:"fight",
    onEnd:won=>{if(fight.practiceSettledGO125)return;fight.practiceSettledGO125=true;onEnd(!!won,fight);}};
  combat=fight;
  return true;
}

function startRaid(raidId, useUniversal, onEnd) {
  const raid = S.raids[raidId];
  if (!useUniversal && raid.keys <= 0) return false;
  if (useUniversal && S.universalKeys <= 0) return false;
  const level = raid.level;
  if (!raidCampaignReady(S, level)) return false;
  const dv = D;
  const wave = spawnRaidWave(raidId, level);
  const reward = raidReward(raidId, level);
  combat = {
    ctx: "raid", raidId, raidLevel: level, floor: level, step: 1, startAt: Date.now(),
    elite: false, boss: raidId === "minerai",
    enemies: wave.enemies, pending: wave.pending,
    heroX: HERO_START, heroHP: dv.maxHP, heroMaxHP: dv.maxHP, heroAtkCd: 0.6,
    heroAttacking: 0, heroHit: 0, skillCds: {}, skillCdMax: {}, buffs: {}, debuffs: {}, skillFxs: [], floats: [], projs: [],
    bg: raidId === "minerai" ? "env_ice" : raidId === "or" ? "env_dragon"
      : raidId === "competence" ? "env_celestial" : "env_forest", status: "fight",
    onEnd: (won) => {
      let payout = { gross: reward, credited: reward, repaid: 0 };
      if (won) {
        update((st) => {
          if (useUniversal) st.universalKeys -= 1; else st.raids[raidId].keys -= 1;
          st.raids[raidId].level = Math.min(RULES.RAID_MAX_LEVEL, level + 1);
          st.raids[raidId].record = Math.max(st.raids[raidId].record, level);
          // Tree bonuses land here, where the resource is actually granted.
          if (raidId === "or") {
            const amount = Math.floor(reward * goldMul(st));
            st.gold += amount; payout = { gross: amount, credited: amount, repaid: 0 };
          } else if (raidId === "minerai") {
            const amount = Math.floor(reward * (1 + (treeSum(st, "minerai") + treeSum(st, "raidMinerai")) / 100));
            st.minerai += amount; payout = { gross: amount, credited: amount, repaid: 0 };
          } else if (raidId === "competence") {
            const amount = Math.floor(reward * (1 + treeSum(st, "skillPts") / 100));
            const pay = creditRebalancedResource(st, "eclat", amount);
            payout = { gross: amount, credited: pay.credited, repaid: pay.repaid };
          } else if (raidId === "evolution") {
            const amount = Math.floor(reward * (1 + treeSum(st, "peRaid") / 100));
            st.pe += amount; payout = { gross: amount, credited: amount, repaid: 0 };
          } else {
            const amount = Math.floor(reward * (1 + treeSum(st, "essence") / 100));
            const pay = creditRebalancedResource(st, "essence", amount);
            payout = { gross: amount, credited: pay.credited, repaid: pay.repaid };
          }
        });
      } else {
        // Défaite/abandon : aucune clé n'est consommée.
        // La clé n'est débitée qu'après une victoire, pour éviter une double punition.
      }
      onEnd(won, payout);
    },
  };
  return true;
}

function startAscensionTrial(onEnd) {
  const plan=heroAscensionPlanGO121(S);
  if(!plan||!plan.ready||!combat||combat.ctx!=="campaign"||combat.status!=="fight")return false;
  flushRewards();
  const dv = D;
  const t = Object.assign({}, ENEMY_TYPES[1], { id: "boss", name: "Gardien de l'Ascension",
    img: "boss_golem", ranged: false });
  const e = makeEnemy("campaign", { type: t, floor: plan.trialFloor, boss: true, x: AW - 60 });
  e.hp = e.maxHP = Math.floor(e.maxHP * 1.5);
  const fight = {
    ctx: "raid", raidId: null, trial: true, floor: plan.trialFloor, step: 1, elite: false, boss: true, startAt: Date.now(),
    enemies: [e], pending: 0, heroX: HERO_START, heroHP: dv.maxHP, heroMaxHP: dv.maxHP,
    heroAtkCd: 0.6, heroAttacking: 0, heroHit: 0, skillCds: {}, skillCdMax: {}, buffs: {}, debuffs: {}, skillFxs: [],
    floats: [], projs: [], bg: "env_celestial", status: "fight",
    onEnd: (won) => onEnd(!!won,plan.stage),
  };
  combat=fight;
  return true;
}

/* -------- damage -------- */
/* ---- timed buffs (hero) and debuffs (enemies), per the reference sheet ----
   Both live on the combat object, so they clear when the fight ends. */
function fxAdd(c, bag, eff, now) {
  c[bag] = c[bag] || {};
  c[bag][eff.key] = { value: eff.value, label: eff.label, until: now + eff.dur * 1000, dur: eff.dur };
}
/* Buffs pass through here on their way to the hero, so something on the field
   can take one first. Both cast paths call it, which is the point -- the
   automatic and the manual route cannot drift apart. */
/* Absorption takes Force, Hate and Rempart and nothing else. Naming the three
   rather than testing the bag matters: Regeneration also lands in "buffs", and
   any future skill that both deals damage and grants a buff would otherwise be
   swallowed whole. */
const STEALABLE = { force: 1, hate: 1, rempart: 1 };
function applyHeroEffect(c, bag, eff, now) {
  if (bag === "buffs" && STEALABLE[eff.key]) {
    const thief = c.enemies.find((e) => e.alive && !e.stolen && !(e.stealCd > 0) &&
      (e.abils || []).indexOf("absorption") >= 0);
    if (thief) {
      thief.stolen = { key: eff.key, value: eff.value, label: eff.label, until: now + 8000 };
      thief.stealCd = 14;
      addBurst(c, "crit", thief.x, "#B15CF6");
      c.floats.push({ id: rid(), x: thief.x, val: 0, crit: false, color: "#B15CF6",
        born: now, text: "VOL !" });
      return;
    }
  }
  fxAdd(c, bag, eff, now);
}
function fxVal(c, bag, key) {
  const b = c && c[bag] && c[bag][key];
  return b && Date.now() < b.until ? b.value : 0;
}
/* The same reduction an ordinary blow goes through, so Rempart genuinely
   answers a boss ability instead of only answering basic attacks. */
/* A sealed skill still counts its cooldown down; it simply cannot be spent.
   Both cast paths ask here, so manual and automatic stay in step. */
/* While the Souverain has its eyes open nothing cast lands, so both cast paths
   ask here rather than each deciding for itself. */
function skillsFizzle(c) {
  return !!(c && c.enemies && c.enemies.some((e) => e.alive && e.gaze > 0));
}
function skillSealed(c, sid) {
  return !!(c && c.sealed && c.sealed[sid] && Date.now() < c.sealed[sid]);
}
/* The Bete Corrompue turns a familiar against its owner, so every read of the
   pet's element goes through this instead of dv.petElem directly. */
function petElemOf(c, dv) {
  return c && c.petCorrupt > 0 ? null : dv.petElem;
}
function heroDmgRed(c) {
  return Math.min(85, (D.dmgRed || 0) + fxVal(c, "buffs", "rempart"));
}
/* V435 · One permanent-Defense sink for every packet that reaches the hero.
   Existing Crit/Rempart/ability semantics stay where they already are; this
   final layer only applies the new gear Defense once, so normal attacks, Boss
   mechanics, Raids, Mega-Bosses and Arena live combat cannot drift apart. */
function damageHero(c, amount, opts) {
  let dealt = Math.max(0, Number(amount) || 0);
  if (!c || dealt <= 0) return 0;
  if (!(opts && opts.ignoreDefense)) {
    const red = Math.min(DEFENSE_REDUCTION_CAP, Math.max(0, Number(D && D.defenseReduction) || 0));
    if (red > 0) dealt = Math.max(1, Math.floor(dealt * (1 - red / 100)));
  }
  dealt = raidPracticeDamageGO117(c,dealt,Date.now());
  if(c.raidPracticeGO117&&c.mountGO122&&c.mountGO122.role==='armor')dealt*=1-c.mountGO122.bonus/100;
  dealt=mountActiveHitGO126(c,'armor',dealt,Date.now());
  c.heroHP -= dealt;
  return dealt;
}
window.__srDamageHeroV435 = damageHero;
function fxList(c, bag) {
  const out = [], now = Date.now();
  const src = (c && c[bag]) || {};
  Object.keys(src).forEach((k) => {
    const b = src[k];
    if (now < b.until) out.push({ key: k, label: b.label, left: (b.until - now) / 1000, dur: b.dur });
  });
  return out;
}
/* Damage used to apply on the same frame the swing started, so a bow dealt its
   damage while the arrow was still leaving the string and Cataclysme killed the
   wave before the fireball touched anything. A hit is now queued and lands when
   the visual reaches the sprite.

   Targets are captured at cast time, so a hit can never leak into the next wave
   after the enemies are replaced, and anything that died in between is skipped
   -- which is what an area effect should do anyway. */
function scheduleHit(c, delay, fn) {
  if (delay <= 0) { fn(); return; }
  (c.hits = c.hits || []).push({ at: Date.now() + delay * 1000, fn: fn });
}
function runDueHits(c, now) {
  if (!c.hits || !c.hits.length) return;
  const due = c.hits.filter((h) => now >= h.at);
  if (!due.length) return;
  c.hits = c.hits.filter((h) => now < h.at);
  due.forEach((h) => h.fn());
}
/* how long the visual needs to reach the sprite */
const HIT_DELAY_MELEE = 0.12;   // mid-swing of the 0.2s attack window
const HIT_DELAY_RANGED = 0.15;  // the projectile converges in about 5 frames
function skillHitDelay(kind) { return Math.min(0.3, vfxDur(kind) * 0.4); }
/* Practice opening only: temper common spell base power, not its growth.
   Skill levels, stats and stars all multiply the same curve. Later combat
   fades into the original damage, with no permanent cap on upgraded skills. */
function openingSkillDamage340(raw,def,floor){
 if(!window.__srPracticeRequested317||def?.rarity!=="COMMUN"||!Number.isFinite(raw)||raw<=0)return raw;
 const f=Math.max(1,Number(floor)||1);
 if(f>=65)return raw;
 const t=Math.max(0,(f-20)/45);
 const blend=t*t*(3-2*t);
 const base=.055+.060*(Math.min(20,f)-1)/19;
 const falloff=def.type==="MONO"?1:.84;
 const scale=(1-blend)*base*falloff+blend;
 return Math.max(1,Math.floor(raw*scale));
}
function skillDamageForContext340(raw,def,c){
 return c?.ctx==="campaign"?openingSkillDamage340(raw,def,c.floor):raw;
}
/* A hit that only tints a sprite for 150ms reads as nothing happened. Every
   landed blow now shoves the target, and the heavier ones kick the whole arena
   for a moment -- the shake decays on wall-clock so a paused fight cannot leave
   the board off-centre. */
function addShake(c, mag) {
  const now = Date.now();
  c.shake = { mag: Math.max(mag, (c.shake && c.shake.until > now) ? c.shake.mag : 0), until: now + 170 };
}
/* Skills outscale enemy health badly: at floor 60 an opening Taillade lands
   269716 on an elite with 14471 health, so every elite died to a single blow and
   not one of their mechanics ever got a turn. Raising elite health cannot fix
   it -- measured, floor 15 still dies in 0.7s at sixteen times the health, while
   floor 140 stretches to 70s. So instead a champion caps what one blow can take:
   four hits minimum, which is the room its ability needs. It costs nothing in
   fights that were already fights, because there no single hit was ever that
   large. */
const ELITE_HIT_CAP = 0.3, BOSS_HIT_CAP = 0.2;
function capChampionHit(e, dmg) {
  const cap = e.boss ? BOSS_HIT_CAP : e.elite ? ELITE_HIT_CAP : 0;
  if (!cap || e.minionOf) return dmg;
  return Math.min(dmg, Math.max(1, Math.floor(e.maxHP * cap)));
}
function applyDamageToEnemy(c, e, dmg, crit, color, src) {
  /* Malédiction et le Familier Toxique annoncent tous deux un bonus valable sur
     toutes les sources. Les coups d’arme appliquent déjà Vulnérabilité dans leur
     calcul de swing ; compétences et DoT la reçoivent ici. Toxique, lui, est
     centralisé ici afin de renforcer arme, compétences, Poison et brûlure sans
     risque d’oubli selon la source. */
  const damageSrc = src || "weapon";
  if (e.arenaProfile) {
    const ap=e.arenaProfile;
    if(damageSrc==="weapon" && Math.random()*100<(ap.blockChance||0)){
      c.floats.push({id:rid(),x:e.x,val:0,crit:false,color:"#8FEFF4",born:Date.now(),blocked:true});return;
    }
    if(damageSrc==="weapon" && crit && (D.critMult||1)>1){
      const eff=1+Math.max(0,(D.critMult||1)-1)*(1-Math.min(80,ap.critRed||0)/100);
      dmg=dmg/Math.max(1,D.critMult||1)*eff;
    }
    const extraRed=(e._arenaRempart&&Date.now()<e._arenaRempart.until)?e._arenaRempart.value:0;
    dmg*=1-Math.min(DEFENSE_REDUCTION_CAP,Math.max(0,Number(ap.defenseReduction)||0))/100;
    dmg*=1-Math.min(85,Math.max(0,(ap.dmgRed||0)+extraRed))/100;
  }
  if (damageSrc !== "weapon") dmg *= 1 + fxVal(c, "debuffs", "vuln") / 100;
  if (petElemOf(c, D) === "toxique") dmg *= 1.10;
  dmg = capChampionHit(e, dmg);
  abilitiesOf(e).forEach((a) => {
    if (a.filter) dmg = Math.max(0, a.filter(c, e, dmg, src || "weapon", !!crit));
  });
  dmg = raidPracticeVulnerabilityGO118(c,e,dmg);
  if(c.raidPracticeGO117&&c.mountGO122&&c.mountGO122.role==='charge'&&e.boss&&damageSrc==='weapon')dmg*=1+c.mountGO122.bonus/100;
  if(e.boss&&damageSrc==='weapon')dmg=mountActiveHitGO126(c,'charge',dmg,Date.now());
  e.hp -= dmg;
  e.hitFlash = 0.28;
  e.recoil = 0.22;
  if(window.__srPracticeRequested317&&c.ctx==="campaign"&&dmg>0)noteEnemyImpact334(e,crit,damageSrc);
  addShake(c, crit ? 5 : 2.5);
  // an ordinary blow used to be a tint and nothing else
  addBurst(c, "hit", e.x, color || "#FFE9A8");
  c.floats.push({ id: rid(), x: e.x, val: dmg, crit, color, born: Date.now() });
  if (crit) addBurst(c, "crit", e.x, color);
  if (e.hp <= 0 && e.alive) {
    e.alive = false;
    addBurst(c, "death", e.x, (e.tier && ENEMY_TIERS[e.tier] && ENEMY_TIERS[e.tier].c) || "#CFE0FF");
    if (c.ctx === "campaign" && !window.__srPracticeRequested317) {
      rewardAcc.gold += goldReward(c.floor);
      // Hero XP is retired in this experimental branch.
    }
  }
}

function resolveArenaBotBasicHit(c,e,dv,abs,delayExtra=0) {
  if(!e||!e.arenaProfile||c.status!=="fight") return;
  const ap=e.arenaProfile,now=Date.now();
  const dodgePct=fxVal(c,"buffs","hate")*0.5;
  if(Math.random()*100<dodgePct){
    c.floats.push({id:rid(),x:c.heroX,val:0,crit:false,color:"#8FC4FF",born:now,dodged:true});
    return;
  }
  if(Math.random()*100<(dv.blockChance||0)){
    c.heroHit=0.1;
    c.floats.push({id:rid(),x:c.heroX,val:0,crit:false,color:"#8FEFF4",born:now,blocked:true});
    return;
  }
  let dmg=ap.damage*(ap.hit||1)*(1+Math.max(0,ap.styleBonus||0)/100);
  if(e._arenaForce&&now<e._arenaForce.until)dmg*=1+e._arenaForce.value/100;
  if(ap.petElem==="toxique")dmg*=1.10;
  if(c._arenaHeroVuln&&now<c._arenaHeroVuln.until)dmg*=1+c._arenaHeroVuln.value/100;
  abs.forEach((a)=>{if(a.outgoing)dmg=a.outgoing(c,e,dmg);});
  let crit=e.nextCrit?true:Math.random()*100<(ap.critChance||0);
  if(e.nextCrit){e.nextCrit=false;dmg*=1.5;}
  if(crit)dmg*=1+Math.max(0,(ap.critMult||1)-1)*(1-dv.critRed/100);
  const totalRed=Math.min(85,dv.dmgRed+fxVal(c,"buffs","rempart"));
  dmg=Math.max(1,Math.floor(dmg*(1-totalRed/100)*(0.9+Math.random()*0.2)));
  if(e.ranged){
    const pk=e.type.proj||"arrow";
    c.projs.push({id:rid(),x:e.x-10,toX:c.heroX,color:pk==="magic"?"#B15CF6":"#CFCFCF",kind:pk,life:0.35});
  }
  scheduleHit(c,(e.ranged?HIT_DELAY_RANGED:HIT_DELAY_MELEE)+delayExtra,()=>{
    if(c.status!=="fight")return;
    dmg=damageHero(c,dmg);
    if(ap.lifesteal>0)e.hp=Math.min(e.maxHP,e.hp+dmg*ap.lifesteal/100);
    c.heroHit=0.22;
    abs.forEach((a)=>{if(a.onLand)a.onLand(c,e);});
    addShake(c,crit?4:2);
    c.floats.push({id:rid(),x:c.heroX,val:dmg,crit,color:"#FF6B6B",born:Date.now()});
    if(c.heroHP<=0){c.heroHP=0;c.status="lost";}
  });
}

/* -------- main simulation tick (33ms, as in the app) -------- */
let lastTick = Date.now();
function tick() {
  const now = Date.now();
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if(window.__srStarterGuidePaused325===true)return;
  const c = combat;
  if (!c) return;
  // ---- settle phase: the fight is decided, hold on the banner a beat so the
  // kill and the victory actually get drawn before the reward screen ----
  if (c.status !== "fight") {
    if (!c._ended && now >= (c.endAt || 0)) { c._ended = true; handleCombatEnd(c); }
    return;
  }
  // ---- entry phase: enemy lands, nobody swings yet ----
  if (now - (c.startAt || 0) < RULES.FIGHT_ENTRY_MS) return;
  if(c.raidPracticeGO117){raidPracticeSpecialTickGO118(c,dt,now,(fraction,guarded,name)=>raidPracticeSpecialImpactGO118(c,now,fraction,guarded,name));if(c.status!=="fight")return;}
  const dv = D;
  const wt = WEAPON_TYPES[dv.weapon] || WEAPON_TYPES.epee;

  const regenPct = dv.regen + fxVal(c, "buffs", "regen");
  if (regenPct > 0 && c.heroHP < c.heroMaxHP) {
    c.heroHP = Math.min(c.heroMaxHP, c.heroHP + regenPct / 100 * c.heroMaxHP * dt);
  }
  if(c.ctx==="arenaLive"){
    const ae=c.enemies.find(e=>e.alive&&e.arenaProfile);
    if(ae){
      const ap=ae.arenaProfile,nowA=Date.now();
      const regBuff=(ae._arenaRegen&&nowA<ae._arenaRegen.until)?ae._arenaRegen.value:0;
      const reg=(ap.regen||0)+regBuff;if(reg>0)ae.hp=Math.min(ae.maxHP,ae.hp+ae.maxHP*(reg/100)*dt);
      if(ap.petElem==="feu"){c._arenaBotBurn=(c._arenaBotBurn||0)+dt;if(c._arenaBotBurn>=1){c._arenaBotBurn=0;let bd=ap.damage*.06*(ap.petElem==="toxique"?1.10:1);bd*=1-heroDmgRed(c)/100;damageHero(c,Math.max(1,Math.floor(bd)));if(c.heroHP<=0){c.heroHP=0;c.status="lost";}}}
      const poison=(c._arenaHeroPoison&&nowA<c._arenaHeroPoison.until)?c._arenaHeroPoison.value:0;
      if(poison>0){c._arenaPoisonTick=(c._arenaPoisonTick||0)+dt;if(c._arenaPoisonTick>=1){c._arenaPoisonTick=0;let pd=c.heroMaxHP*(poison/100)/8*(ap.petElem==="toxique"?1.10:1);pd*=1-heroDmgRed(c)/100;damageHero(c,Math.max(1,Math.floor(pd)));if(c.heroHP<=0){c.heroHP=0;c.status="lost";}}}
      (ap.skills||[]).forEach((entry,i)=>{const def=entry.def||entry;if(!def)return;const key='b'+i;if(c.botSkillCds[key]==null)c.botSkillCds[key]=.8+i*.55;c.botSkillCds[key]-=dt;if(c.botSkillCds[key]>0)return;const lv=entry.level||1,stars=entry.stars||0,cd=Math.max(1,def.cd*(1-Math.min(80,ap.skillCd||0)/100));c.botSkillCds[key]=cd;
        if(def.mult){const mult=skillMult(def)*(1+(lv-1)*SKILL_LEVEL_GROWTH)*ascendPowerMul(stars,'skill');let sd=ap.damage*mult*(1+(ap.skillDmg||0)/100);sd*=1-heroDmgRed(c)/100;if(ap.petElem==='toxique')sd*=1.10;const vuln=(c._arenaHeroVuln&&nowA<c._arenaHeroVuln.until)?c._arenaHeroVuln.value:0;sd*=1+vuln/100;sd=damageHero(c,Math.max(1,Math.floor(sd)));c.floats.push({id:rid(),x:c.heroX,val:sd,crit:false,color:def.color||'#C79BFF',born:nowA,text:def.name});if(c.heroHP<=0){c.heroHP=0;c.status='lost';}}
        if(def.heal){const h=ae.maxHP*skillHeal(def,lv)/100;ae.hp=Math.min(ae.maxHP,ae.hp+h);}
        if(def.eff){const ef=skillEff(def,lv),until=nowA+ef.dur*1000;if(ef.stat==='dmg')ae._arenaForce={value:ef.value,until};else if(ef.stat==='dmgRed')ae._arenaRempart={value:ef.value,until};else if(ef.stat==='haste')ae._arenaHaste={value:ef.value,until};else if(ef.stat==='regen')ae._arenaRegen={value:ef.value,until};else if(ef.stat==='slow')c._arenaHeroSlow={value:ef.value,until};else if(ef.stat==='vuln')c._arenaHeroVuln={value:ef.value,until};else if(ef.stat==='poison')c._arenaHeroPoison={value:ef.value,until};}
      });
    }
  }
  // Poison ticks on the whole wave for as long as the debuff lasts
  // Feu familiars burn the wave once a second
  if (petElemOf(c, dv) === "feu") {
    c._burnAcc = (c._burnAcc || 0) + dt;
    if (c._burnAcc >= 1) {
      c._burnAcc = 0;
      c.enemies.filter((e) => e.alive).forEach((e) =>
        applyDamageToEnemy(c, e, Math.max(1, Math.floor(dv.damage * 0.06)), false, "#FF7A3D", "dot"));
    }
  }
  // Braise: embers stack on the hero and only a heal clears them
  if (c.burn > 0) {
    c._burnHero = (c._burnHero || 0) + dt;
    if (c._burnHero >= 1) {
      c._burnHero = 0;
      const b = damageHero(c, enemyAbilityDamageV381(c.heroMaxHP * 0.005 * c.burn));
      c.floats.push({ id: rid(), x: c.heroX, val: b, crit: false, color: "#FF7A3D", born: now });
      if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
    }
  }
  const poisonPct = fxVal(c, "debuffs", "poison");
  if (poisonPct > 0) {
    c._poisonAcc = (c._poisonAcc || 0) + dt;
    if (c._poisonAcc >= 1) {
      c._poisonAcc = 0;
      c.enemies.filter((e) => e.alive).forEach((e) =>
        applyDamageToEnemy(c, e, Math.max(1, Math.floor(e.maxHP * poisonPct / 100 / 8)), false, "#7ED321", "dot"));
    }
  }
  c.heroAttacking = Math.max(0, c.heroAttacking - dt);
  c.heroHit = Math.max(0, c.heroHit - dt);

  const alive = c.enemies.filter((e) => e.alive);
  const target = alive.sort((a, b) => a.x - b.x)[0];

  // ---- HERO ----
  // Stunned means stunned: no step, no swing, no skill. Cooldowns keep running,
  // so a stun costs you the window rather than resetting your rotation.
  c.heroStun = Math.max(0, (c.heroStun || 0) - dt);
  if (target && !(c.heroStun > 0)) {
    const dist = target.x - c.heroX;
    const inRange = dist <= wt.range + 2;
    // Range used to be checked for melee only, so a bow with 220 of reach still
    // fired at a target 240 away. Everyone closes to their own range now.
    if (!inRange) {
      const wob = 0.88 + 0.2 * Math.sin(now / 230);
      c.heroX = Math.min(target.x - wt.range, c.heroX + dv.moveSpeed * dt * wob);
    } else {
      c.heroAtkCd -= dt;
      if (c.heroAtkCd <= 0) {
        c.heroAtkCd = (1 / (dv.attackSpeed * wt.speed * (1 + fxVal(c, "buffs", "hate") / 100)))
          * (0.88 + Math.random() * 0.24) * (target.arenaProfile && target.arenaProfile.petElem === "glace" ? 1.12 : 1)
          * (c._arenaHeroSlow && Date.now()<c._arenaHeroSlow.until ? 1+c._arenaHeroSlow.value/100 : 1);
        c.heroAttacking = 0.2;
        // weapon-type affixes only apply to the matching attack type
        const styleMul = wt.attackType === "MELEE"
          ? 1 + (dv.meleeDmg || 0) / 100
          : 1 + (dv.rangedDmg || 0) / 100;
        // "Double attaque": the swing may immediately land a second time
        const swings = Math.random() * 100 < (dv.doubleAtk || 0) ? 2 : 1;
        const buffDmg = 1 + fxVal(c, "buffs", "force") / 100;
        const vuln = 1 + fxVal(c, "debuffs", "vuln") / 100;
        const swingDelay = wt.attackType === "MELEE" ? HIT_DELAY_MELEE : HIT_DELAY_RANGED;
        for (let sw = 0; sw < swings; sw++) {
          // anything that blunts the hero's swing stacks here, floored at 30%
          // of his damage so no combination can read as doing nothing at all
          const blunt = Math.min(70, fxVal(c, "debuffs", "intimide") + fxVal(c, "debuffs", "cendre"));
          let dmg = dv.damage * (wt.hit || 1) * styleMul * buffDmg * vuln * (1 - blunt / 100);
          const crit = Math.random() * 100 < dv.critChance;
          if (crit) dmg *= dv.critMult;
          if (c.boss) dmg *= (1 + dv.bossDmg / 100);
          dmg = Math.floor(dmg * (0.9 + Math.random() * 0.2));
          const col = sw ? "#FFC29B" : "#FFE9A8";
          const steal = dv.lifesteal;
          scheduleHit(c, swingDelay, () => {
            if (!target.alive) return;
            applyDamageToEnemy(c, target, dmg, crit, col, "weapon");
            if (steal > 0) c.heroHP = Math.min(c.heroMaxHP, c.heroHP + dmg * steal / 100);
          });
        }
        if (wt.attackType === "RANGED") {
          c.projs.push({ id: rid(), x: c.heroX + 20, toX: target.x,
            color: wt.projectile === "magic" ? "#9B5CF6" : "#E8B44A",
            kind: wt.projectile || "arrow", life: 0.35 });
        }
      }
    }
    // ---- SKILLS ----
    // Cooldowns always run; whether a ready skill fires by itself is the
    // player's call. Manual casting goes through castSkill(), which reuses this
    // very block, so the two paths can never drift apart.
    S.skillSlots.slice(0, skillSlotCount(S)).forEach((sid) => {
      if (!sid || !S.skills[sid]) return;
      const def = SKILL_DEFS.find((x) => x.id === sid);
      if (!def) return;
      c.skillCds[sid] = (c.skillCds[sid] || 0) - dt;
      if (c.skillCds[sid] <= 0 && S.autoSkills && !window.__srSkillGuideHold338?.(sid) && !skillSealed(c, sid) && !skillsFizzle(c)) {
        c.skillCds[sid] = def.cd * (1 - (dv.skillCdCut || 0) / 100);
        c.skillCdMax[sid] = c.skillCds[sid];
        const fxKind = def.fx || "impact";
        // keep a few concurrent effects so a multi-skill burst reads properly,
        // but cap the list so a fast build cannot flood the arena
        c.skillFxs.push({ id: def.id, color: def.color, fx: fxKind,
          life: vfxDur(fxKind), max: vfxDur(fxKind),
          // Visual metadata only. The damage scheduler retains its original target.
          monoTargetGO172: def.type === "MONO" && target ? {id:target.id,x:target.x,boss:!!target.boss} : null });
        if (c.skillFxs.length > 4) c.skillFxs.shift();
        if (def.mult > 0) {
          const raw = Math.floor((window.__srV284SkillDamage ? window.__srV284SkillDamage(def, S.skills[sid].level) : skillDamageMult(dv.damage * skillMult(def), S.skills[sid].level))
            * (1 + (dv.skillDmgBonus || 0) / 100));
          const sdmg = skillDamageForContext340(raw,def,c);
          const wide = def.type === "AOE" || def.type === "CHAINE" || def.type === "DEBUFF";
          const struck = wide ? c.enemies.filter((e) => e.alive) : [target];
          scheduleHit(c, skillHitDelay(fxKind), () => {
            struck.forEach((e) => { if (e && e.alive) applyDamageToEnemy(c, e, sdmg, true, def.color, "skill"); });
          });
        }
        if (def.heal) {
          const amt = Math.floor(c.heroMaxHP * skillHeal(def, S.skills[sid].level) / 100);
          c.heroHP = Math.min(c.heroMaxHP, c.heroHP + amt);
          c.burn = 0;   // a heal smothers the embers
          c.floats.push({ id: rid(), x: c.heroX, val: amt, crit: false, color: "#84E891", born: now, heal: true });
        }
        if (def.eff) {
          // buffs land on the hero, debuffs on the wave
          applyHeroEffect(c, def.cat === "DEBUFF" ? "debuffs" : "buffs", skillEff(def, S.skills[sid].level), now);
        }
      }
    });
  }
  c.heroX = Math.max(24, Math.min(AW - 40, c.heroX));

  // ---- ENEMIES ----
  c.enemies.forEach((e) => {
    if (!e.alive) return;
    const abs = abilitiesOf(e);
    abs.forEach((a) => { if (a.tick) a.tick(c, e, dt, now); });
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    e.recoil = Math.max(0, (e.recoil || 0) - dt);
    e.attacking = Math.max(0, e.attacking - dt);
    if (e.vanish > 0 || e.flying > 0 || e.stagger > 0) return;   // gone, airborne or reeling
    const dist = e.x - c.heroX;
    /* Section 19: a ranged enemy used to hold at 150, more than three times a
       sword's reach, and the hero walks at 24 against its 34. Measured, that
       cost a melee hero 7.6 s to land a first blow while being shot from 3.0 s
       -- four and a half seconds of taking fire with no answer. Holding at 110
       leaves the archer its advantage and its stand-off, without making melee a
       spectator. */
    const fireRange = e.ranged ? ENEMY_FIRE_RANGE : 40;
    // e.x is clamped to heroX + fireRange, but (x + 40) - x is not exactly 40
    // for every float, so dist could settle at 40.000000000000014 and keep the
    // enemy in the approach branch for ever -- walking on the spot, its attack
    // cooldown never ticking. It only bit melee enemies, because a ranged one
    // is still being closed on by the hero and never comes to rest.
    if (dist > fireRange + 0.01) {
      const wob = 0.86 + 0.24 * Math.sin(now / 250 + e.phase);
      e.x = Math.max(c.heroX + fireRange, e.x - ENEMY_SPEED * e.speedVar * dt * wob);
    } else {
      e.atkCd -= dt;
      if (e.atkCd <= 0) {
        e.atkCd = (e.arenaProfile ? (1/Math.max(.1,e.arenaProfile.attackSpeed||1))*(.88+Math.random()*.24)/(e._arenaHaste&&Date.now()<e._arenaHaste.until?1+e._arenaHaste.value/100:1) : (1.15 + Math.random() * 0.5)) * (1 + fxVal(c, "debuffs", "slow") / 100)
          * (petElemOf(c, dv) === "glace" ? 1.12 : 1) * (e.frenzy ? 0.5 : 1)
          * (e.flurry > 0 ? 0.34 : 1)
          * (e.stolen && e.stolen.key === "hate" ? 1 / (1 + e.stolen.value / 100) : 1)
          * ((e.mutations || 0) >= 1 ? 0.7 : 1);
        e.attacking = 0.2;
        // Arena rivals use true hit events. Double attaque therefore creates
        // a second swing instead of doubling one damage packet.
        if(e.arenaProfile){
          const hits=Math.random()*100<(e.arenaProfile.doubleAtk||0)?2:1;
          resolveArenaBotBasicHit(c,e,dv,abs,0);
          if(hits===2)resolveArenaBotBasicHit(c,e,dv,abs,0.09);
          return;
        }
        // Hâte also grants a window to dodge outright
        const dodgePct = fxVal(c, "buffs", "hate") * 0.5;
        if (Math.random() * 100 < dodgePct) {
          c.floats.push({ id: rid(), x: c.heroX, val: 0, crit: false,
            color: "#8FC4FF", born: now, dodged: true });
          return;
        }
        // "Chance de blocage": the attack is negated outright
        if (Math.random() * 100 < (dv.blockChance || 0)) {
          c.heroHit = 0.1;
          c.floats.push({ id: rid(), x: c.heroX, val: 0, crit: false,
            color: "#8FEFF4", born: now, blocked: true });
        } else {
        let dmg = e.dmg;
        abs.forEach((a) => { if (a.outgoing) dmg = a.outgoing(c, e, dmg); });
        const crit = e.nextCrit ? true : Math.random() * 100 < 8;
        if (e.nextCrit) { e.nextCrit = false; dmg *= 1.5; }
        if (crit) dmg*=1.6*(1-dv.critRed/100);
        const totalRed = Math.min(85, dv.dmgRed + fxVal(c, "buffs", "rempart"));
        dmg = Math.floor(dmg * (1 - totalRed / 100) * (0.9 + Math.random() * 0.2));
        if (e.ranged) {
          const pk = e.type.proj || "arrow";
          c.projs.push({ id: rid(), x: e.x - 10, toX: c.heroX,
            color: pk === "magic" ? "#B15CF6" : "#CFCFCF", kind: pk, life: 0.35 });
        }
        // the hero's blows already waited for their animation; the enemy's did
        // not, so a mage's bolt landed before it had left his hand
        scheduleHit(c, e.ranged ? HIT_DELAY_RANGED : HIT_DELAY_MELEE, () => {
          if (c.status !== "fight") return;
          dmg = damageHero(c, dmg);
          c.heroHit = 0.22;
          abs.forEach((a) => { if (a.onLand) a.onLand(c, e); });
          addShake(c, crit ? 4 : 2);
          c.floats.push({ id: rid(), x: c.heroX, val: dmg, crit, color: "#FF6B6B", born: Date.now() });
          if (c.heroHP <= 0) { c.heroHP = 0; c.status = "lost"; }
        });
        }
      }
    }
    e.x = Math.max(c.heroX + 30, Math.min(AW - 24, e.x));
  });

  // hits land before the win check, so a killing blow ends the wave on its frame
  runDueHits(c, now);
  cullMinions(c);

  // ---- projectiles / floats / fx ----
  c.projs = c.projs.map((p) => {
    p.x += (p.toX - p.x) * 0.5; p.life -= dt; return p;
  }).filter((p) => p.life > 0);
  c.floats = c.floats.filter((f) => now - f.born < 900);
  if (c.skillFxs.length) {
    c.skillFxs.forEach((f) => { f.life -= dt; });
    c.skillFxs = c.skillFxs.filter((f) => f.life > 0);
  }

  // ---- win check ----
  if (c.status === "fight" && !c.enemies.some((e) => e.alive)) {
    if (c.pending > 0) {
      c.pending -= 1;
      const rbw = c.pending === 0 ? RAID_BOSSES[c.raidId] : null;   // final wave = the boss
      const t = rbw
        ? Object.assign({}, ENEMY_TYPES[1], { id: "raidboss", name: rbw.name, img: rbw.img,
            ranged: !!rbw.ranged, proj: rbw.proj || "magic" })
        : ENEMY_TYPES[Math.floor(Math.random() * ENEMY_TYPES.length)];
      c.enemies = [makeEnemy("raid", { type: t, name: rbw ? rbw.name : undefined,
        tier: rbw ? rbw.tier : undefined, boss: !!rbw, abils: rbw ? rbw.abils : null,
        raidId: c.raidId, raidLevel: c.raidLevel, x: AW - 60 })];
      c.startAt = now;   // short entry beat between waves too
    } else {
      c.status = "won";
    }
  }

  // decided this tick? start the hold rather than ending immediately.
  // The step that completes a floor holds longer so the climb stays legible.
  if (c.status === "won" || c.status === "lost") {
    const clearsFloor = c.status === "won" && c.ctx === "campaign" &&
      c.step >= RULES.STEPS_PER_FLOOR;
    c.endAt = now + RULES.FIGHT_HOLD_MS + (clearsFloor ? RULES.FLOOR_CLEAR_MS : 0);
  }
}

let treeRefund = 0;      // PE handed back when the tree was rebuilt
let bossReward = null;   // surfaced by the UI right after a first Boss clear
let notable = null;      // milestone worth a toast, drained on the next render
let rewardNotice = null;  // récompenses de combat, affichées sans interrompre le jeu
let skipNotice = null;    // détail d’un étage sauté
let timerNoticeSeen = { tree: null, eggs: {} }; // évite de répéter les notifications de fin

function addPaidFloorRewards(floor, gold, exp) {
  if (floorRewardPaid.floor !== floor) {
    floorRewardPaid = { floor, gold: 0, exp: 0 };
  }
  floorRewardPaid.gold += Math.max(0, Math.floor(gold || 0));
  floorRewardPaid.exp += Math.max(0, Math.floor(exp || 0));
}
function takePaidFloorRewards(floor) {
  if (floorRewardPaid.floor !== floor) return { gold: 0, exp: 0 };
  const out = { gold: floorRewardPaid.gold, exp: floorRewardPaid.exp };
  floorRewardPaid = { floor: null, gold: 0, exp: 0 };
  return out;
}

function handleCombatEnd(c) {
  if (c.ctx === "arenaLive") {
    const won=c.status==="won",cb=c.onEnd;
    if(cb)cb(won);
    return;
  }
  if (c.ctx === "raid" || c.ctx === "mega") {
    const won = c.status === "won";
    const cb = c.onEnd;
    combat = null;
    if (cb) cb(won);
    return;
  }
  const won = c.status === "won";
  update((s) => {
    const dv = computeDerived(s);
    const earnedGold = Math.floor(rewardAcc.gold * goldMul(s));
    const earnedExp = 0;
    s.gold += earnedGold;
    addPaidFloorRewards(c.floor, earnedGold, earnedExp);
    rewardAcc.gold = 0; rewardAcc.exp = 0;
    grantLevels(s);

    // Une seule notification par étage : les flush intermédiaires ont déjà crédité
    // le joueur, mais leurs montants sont conservés dans floorRewardPaid.
    const floorFinished = won && c.step >= RULES.STEPS_PER_FLOOR;
    if (floorFinished || !won) {
      const paid = takePaidFloorRewards(c.floor);
      rewardNotice = { gold: paid.gold, exp: paid.exp, boss: !!c.boss, floor: c.floor };
    }
    if (won) {
      // a floor clears every half minute, so only the milestones get a toast
      if (c.elite && !c.boss) {
        notable = { msg: "Élite vaincue · étage " + c.floor, icon: "swords" };
      }
      if (s.floor + 1 > s.recordFloor) notable = { msg: "Nouveau record · étage " + (s.floor + 1), icon: "trophy" };
      if (c.boss) {
        const bk = String(c.floor);
        s.bossClears[bk] = true;
        notable = c.floor === 50
          ? { msg: "Boss 50 vaincu · MÉGA BOSS débloqué !", icon: "crown" }
          : { msg: "Boss vaincu · étage " + c.floor, icon: "trophy" };
        // the accelerator is tied to the FIRST clear and never repeats
        if (!s.bossRewardsClaimed[bk]) {
          s.bossRewardsClaimed[bk] = true;
          const rw = bossFirstClearReward(c.floor);
          if (rw) {
            grantRunesGO130(s,rw.key,rw.qty);
            bossReward = { floor: c.floor, key: rw.key, qty: rw.qty, megaFloor: false };
          }
        }
        s.eventProgress.hard = (s.eventProgress.hard || 0) + 1;
      }
      s.eventProgress.floors = (s.eventProgress.floors || 0) + 1;
      if (c.boss) {
        s.pendingBossFloor = 0; s.step = 1; s.floor += 1;
      } else if (s.step < campaignWaveCount(s.floor)) s.step += 1;
      else {
        const clearedFloor = s.floor;
        s.step = 1;
        const pendingBoss = Number(s.pendingBossFloor || 0);
        if (!(pendingBoss && pendingBoss === s.floor + 1)) s.floor += 1;
        floorFlash = { floor: s.floor, until: Date.now() + RULES.FLOOR_FLASH_MS };
      }
      s.recordFloor = Math.max(s.recordFloor, s.floor);
      if (isCheckpoint(s.floor)) s.checkpoint = Math.max(s.checkpoint, s.floor);
    } else {
      const cp = Math.max(s.checkpoint, 1);
      if (c.boss) { s.pendingBossFloor = s.floor; s.floor = Math.max(1, s.floor - 1); }
      else s.floor = Math.max(cp, s.floor - 1);
      s.step = 1;
    }
  }, { skipRender: route !== "accueil" });
  // V438: campaign progression is autonomous. Completing a wave while the
  // player is inspecting Equipment (or another interactive screen) must not
  // replace #screen and destroy open panels / horizontal scroll positions.
  if (route !== "accueil") renderHUD();
  setTimeout(startCampaign, 40);
}

/* -------- periodic reward flush (live gold, as in the app) -------- */
function flushRewards() {
  const c = combat;
  if (!c || c.ctx !== "campaign") return;
  if (rewardAcc.gold <= 0 && rewardAcc.exp <= 0) return;
  update((st) => {
    const dv = computeDerived(st);
    const paidGold = Math.floor(rewardAcc.gold * goldMul(st));
    const paidExp = 0;
    st.gold += paidGold;
    addPaidFloorRewards(c.floor, paidGold, paidExp);
    rewardAcc.gold = 0; rewardAcc.exp = 0;
    grantLevels(st);
  }, { skipRender: route !== "accueil" });
  // Background campaign rewards must not destroy the interactive DOM of other
  // screens. Keep the persistent HUD current without rebuilding #screen.
  if (route !== "accueil") renderHUD();
}

/* =========================================================================
   ACTIONS
   ========================================================================= */
function allocStat(key, pts) {
  /* Chance Critique was removed from level allocation in V390. Whitelist the
     three remaining destinations so stale cached buttons cannot spend points
     into a retired stat. */
  if (!["sante", "degats", "critred"].includes(key)) return;
  update((s) => {
    const n = Math.min(pts, s.statPoints);
    if (n <= 0) return;
    s.stats[key] += n; s.statPoints -= n;
  });
}

/* Mastery raised the odds of a high rarity, but nothing stopped one appearing
   at Forge 3 -- a lucky early roll handed out a Mythique that outclassed
   everything the next twenty levels could forge, and the climb lost its point.
   Each tier now has a floor. A roll above what the Forge can produce steps down
   to the best tier it can, so the odds are never wasted, they just land lower. */
const RARITY_MIN_FORGE = {
  COMMUN: 1, PEU_COMMUN: 4, RARE: 12, EPIQUE: 15, HEROIQUE: 22, MYTHIQUE: 28,
  ARTEFACT: 35, LEGENDAIRE: 40, INFERNAL: 999, IMMORTEL: 45, DIVIN: 48,
};
function rarityAllowed(rarity, forgeLevel, state) {
  const st = state || S;
  if (rarity === "INFERNAL") return false;
  const stars = starsOf(st, "forge");
  let min = RARITY_MIN_FORGE[rarity] || 1;
  if (stars >= 1 && rarity === "PEU_COMMUN") min = 1;
  if (stars >= 2 && rarity === "RARE") min = 1;
  if (forgeLevel < min) return false;
  if (rarity === "DIVIN") return (st.ascension || 0) >= 1;
  return true;
}
function forgeRarityRequirement(rarity, state) {
  const st = state || S;
  const stars = starsOf(st, "forge");
  if (rarity === "INFERNAL") return { text: "Rareté retirée", pill: "RETIRÉ" };
  if (rarity === "PEU_COMMUN" && stars >= 1) return { text: "Plancher après Ascension équipement I", pill: "★" };
  if (rarity === "RARE" && stars >= 2) return { text: "Plancher après Ascension équipement II", pill: "★★" };
  if (rarity === "DIVIN") return { text: "Ascension personnage · Forge 48", pill: "ASC." };
  const min = RARITY_MIN_FORGE[rarity] || 1;
  return { text: "Forge " + min, pill: String(min) };
}
/* The gate was real in the roll but not in the rates: getRates still handed a
   locked tier its share, capRarityForForge quietly stepped that roll down, and
   every panel went on printing the ungated number. So the Forge promised 2.7%
   Epique at level 8 and delivered 4.2%, and the upgrade preview listed Mythique
   odds six levels before Mythique could exist -- a blockade you could only see,
   never feel. Fold a locked tier's weight into the highest unlocked one here,
   once, and let the roll and every display read the same table. */
function gateForgeRates(rates, forgeLevel) {
  const out = Object.assign({}, rates);
  let top = orderFor("forge")[0];
  orderFor("forge").forEach((r) => { if (rarityAllowed(r, forgeLevel)) top = r; });
  orderFor("forge").forEach((r) => {
    if (rarityAllowed(r, forgeLevel)) return;
    out[top] = (out[top] || 0) + (out[r] || 0);
    out[r] = 0;
  });
  return out;
}
/* Kept as a guard rather than a step: with gated rates a roll can no longer
   land on a locked tier, but nothing downstream should depend on that. */
function capRarityForForge(rarity, forgeLevel) {
  let i = orderFor("forge").indexOf(rarity);
  while (i > 0 && !rarityAllowed(orderFor("forge")[i], forgeLevel)) i -= 1;
  return orderFor("forge")[i];
}
/* What the eight tiers mean, in one place, behind the (i). */
/* Section 14's filter, one row per rarity. Tapping a row keeps or discards it;
   discarded rarities are recycled the moment the Forge strikes them. A rarity
   the current Forge level cannot roll is shown greyed, because turning it off
   would change nothing today and everything the day it unlocks. */
function showForgeFilterPicker(section) {
  const lv = S.forge.level;
  const batches = [1, 3, 5, 10];
  const unlockedBatch = Math.max(1, Math.floor(typeof forgeBatch === "function" ? forgeBatch(S) : 1));
  const selectedBatch = Math.max(1, Math.floor(Number(S.forge.autoBatch) || 1));
  const cost = forgeCost(lv);
  const availableBatches=batches.filter(n=>n<=unlockedBatch);
  const maxBatch=availableBatches[availableBatches.length-1]||1;
  const actualBatch=availableBatches.includes(selectedBatch)?selectedBatch:forgeBatchAllowedGO209(selectedBatch);
  const autoUnlocked=forgeAutoUnlocked335(S);
  const autoActive=autoUnlocked&&!!S.forge.autoForge;
  const pendingCount = forgePendingGO209().length;
  const manualBusy = pendingCount>0||forgeAnimActive();
  const manualLot = maxBatch>1 ? '<details class="srForgeFilterSection458 forgeFilterDetails256"><summary class="srForgeFilterSectionHead458"><div><b>Forger un lot à la main</b></div></summary>'+
    '<div class="srForgeFilterActions458">'+btn("Forger ×"+maxBatch+" · "+ic("minerai",10)+fmt(cost*maxBatch),
      {cls:"blue",act:"forgeFromAuto254",arg:maxBatch,dis:manualBusy||Number(S.minerai||0)<cost*maxBatch})+'</div></details>' : "";
  const rows = orderFor("forge").map((r) => {
    const c = RARITY[r].c;
    const kept = S.forge.keep[r] !== false;
    const reachable = rarityAllowed(r, lv);
    const req = forgeRarityRequirement(r);
    const price = ShadowreachForgeFlow.salePrice({rarity:r});
    const saleLabel = kept ? "À COMPARER" : (S.forge.filter ? "VENTE AUTO" : "VENTE SI FILTRE ACTIF") + (price === null ? "" : " · +" + fmt(price) + " Or");
    return '<button type="button" class="srForgeRarity458 ' + (kept ? "keep" : "recycle") +
      (reachable ? "" : " locked") + '" style="--rc:' + c + '" data-act="forgeKeep" data-arg="' + r + '" aria-pressed="' + String(kept) + '">' +
      '<span class="srForgeRarityIcon458">' + ic(kept ? "bag" : "trash", 13) + "</span>" +
      '<span class="srForgeRarityText458"><b>' + RARITY[r].label + '</b><small>' +
        saleLabel + (reachable ? "" : " · " + req.pill) + "</small></span>" +
      '<span class="srForgeRarityState458">' + (kept ? "✓" : "♻") + "</span></button>";
  }).join("");
  const batchButtons = availableBatches.map(n =>
    '<button type="button" class="srBatch266 '+(actualBatch===n?"on":"")+'" data-act="autoForgeBatch266" data-arg="'+n+
    '" aria-label="'+n+(n===1?' pièce':' pièces')+'" aria-pressed="'+(actualBatch===n)+'">×'+n+'</button>'
  ).join("");
  const machineMode=!autoUnlocked
    ? '<div class="srForgeFilterHint458">'+esc(forgeAutoUnlockHint335())+'</div>'+
      (S.forge.autoForge?btn("Désactiver l’Auto",{cls:"dark",act:"forgeAutoToggle254",style:"min-height:44px"}):"")
    : '<div style="padding:2px 0">'+btn(autoActive?"Arrêter l’Auto":"Activer l’Auto",
        {cls:autoActive?"dark":"green",act:"forgeAutoToggle254",style:"min-height:44px"})+'</div>'+
      (maxBatch>1?'<div id="srAutoBatch266" class="srAutoBatch458"><b>Pièces à la fois</b><div class="srBatchBtns266 mt6">'+batchButtons+'</div></div>':
        '<small class="dim" style="display:block;margin-top:8px">Forge 1 pièce à la fois.</small>');
  openModal(
    '<div class="srForgeFilterModal458 forgeAuto323">' +
      '<section class="srForgeFilterSection458 auto">' +
        '<div class="srForgeFilterSectionHead458"><div><b>Forge automatique</b></div>' +
          (autoUnlocked?'<span class="pill" style="color:'+(autoActive?"var(--greenLit)":"var(--dim)")+'">'+(autoActive?"Activée":"Désactivée")+'</span>':'')+
        '</div>'+machineMode+
      '</section>'+
      manualLot+
      '<details class="srForgeFilterSection458 filter forgeFilterDetails256"' + (section === "filter" ? " open" : "") + '>' +
        '<summary class="srForgeFilterSectionHead458"><div><b>Vente par rareté</b><small>Choisis les pièces à vendre automatiquement</small></div>' +
          '<span class="pill" style="color:' + (S.forge.filter ? "var(--purpleLit)" : "var(--dim)") +
          ';border-color:' + (S.forge.filter ? "var(--purple)" : "var(--line)") + '">' +
          (S.forge.filter ? "Activée" : "Désactivée") + "</span></summary>" +
        '<div class="srForgeFilterActions458">' +
          btn(S.forge.filter ? "Désactiver la vente auto" : "Activer la vente auto",
            { cls: S.forge.filter ? "purple" : "dark", small: true, act: "forgeFilterToggle" }) +
          btn("Tout comparer", { cls: "ghost", small: true, act: "forgeKeepAll" }) +
        "</div>" +
        '<div class="srForgeFilterHint458">Les raretés non cochées seront vendues si la vente auto est activée.</div>' +
        '<div class="srForgeRarityGrid458">' + rows + "</div>" +
      "</details>" +
    "</div>",
    "Auto");
}
/* GO113: forge planning is a read-only decision tool. It uses the actual
   gated roll distribution; no RNG, inventory, economy or save mutation. */
function forgePlanChance(percent, count) {
  const p = Math.max(0, Math.min(1, Number(percent) / 100 || 0));
  const n = Math.max(0, Math.floor(Number(count) || 0));
  if (!n || !p) return 0;
  if (p === 1) return 100;
  return -Math.expm1(n * Math.log1p(-p)) * 100;
}
function forgePlanRows(rates, order, keeps, count) {
  const weights = order.map(r => Math.max(0, Number(rates[r]) || 0));
  const total = weights.reduce((sum,n)=>sum+n,0);
  return order.map((rarity,i)=>{
    const probability = total > 0 ? weights.slice(i).reduce((sum,n,j)=>sum+(keeps(order[i+j])?n:0),0)/total*100 : 0;
    return {rarity,probability,ten:forgePlanChance(probability,10),
      hundred:forgePlanChance(probability,100),budget:forgePlanChance(probability,count)};
  });
}
function forgePlanHTML(rates, lv) {
  const cost=Number(forgeCost(lv)), count=cost>0?Math.max(0,Math.floor((Number(S.minerai)||0)/cost)):0;
  const order=orderFor("forge");
  const rows=forgePlanRows(rates,order,r=>rarityAllowed(r,lv,S)&&forgeKeeps(S,r),count);
  const pct=n=>n===0?"0 %":n>=100?"100 %":n<0.01?"< 0,01 %":n>99.99?"> 99,99 %":n.toLocaleString("fr-FR",{maximumFractionDigits:2})+" %";
  return '<section class="card mt8" style="padding:10px;overflow-wrap:anywhere" aria-label="Planificateur de Forge">'+
    '<div class="b small" style="color:var(--goldLit)">PLANIFICATEUR DE FORGE</div>'+
    '<p class="tiny mute">Ton stock permet '+fmt(count)+' forge(s) payante(s) à '+fmt(cost)+' minerai chacune. Probabilité de conserver au moins une pièce de la rareté indiquée ou supérieure.</p>'+
    '<div style="display:grid;grid-template-columns:minmax(0,1.3fr) repeat(3,minmax(0,1fr));gap:4px;align-items:center;font-size:10px;text-align:right">'+
    '<b style="text-align:left">Cible</b><b>×10</b><b>×100</b><b>Ton stock</b>'+
    rows.filter(r=>rarityAllowed(r.rarity,lv,S)).map(r=>'<b style="text-align:left;color:'+RARITY[r.rarity].c+'">'+esc(RARITY[r.rarity].label)+'</b><span>'+esc(pct(r.ten))+'</span><span>'+esc(pct(r.hundred))+'</span><span>'+esc(pct(r.budget))+'</span>').join('')+
    '</div><p class="tiny mute mt6">Le filtre de recyclage est pris en compte. Estimation à taux actuels constants, hors objets gratuits et futures améliorations. Aucun résultat garanti.</p></section>';
}
function showRarityInfo() {
  const lv = S.forge.level;
  const rates = gateForgeRates(getRates("forge", lv, S.ascension, starsOf(S, "forge")), lv);
  const rows = orderFor("forge").map((r) => {
    const c = RARITY[r].c;
    const min = RARITY_MIN_FORGE[r] || 1;
    const req = forgeRarityRequirement(r);
    const ok = rarityAllowed(r, lv, S);
    const rate = ok ? (rates[r] || 0) : 0;
    return '<div class="itemRow" style="border-left-color:' + c + ";opacity:" + (ok ? 1 : 0.45) + '">' +
      '<div class="imini" style="width:22px;height:22px;border-color:' + c + '80;box-shadow:0 0 8px ' + c + '3d">' +
        ic("swords", 12) + "</div>" +
      '<div class="flex1"><div class="b small" style="color:' + c + '">' + RARITY[r].label +
        '<span class="mute" style="font-weight:700"> ×' + RARITY_MUL[r] + " puissance</span></div>" +
      '<div class="mute tiny b">' + (ok
        ? req.text + " · " + rate.toFixed(rate < 10 ? 1 : 0) + "% par forge"
        : "Débloqué : " + req.text) + "</div></div>" +
      (ok ? '<span class="pill" style="color:' + c + ";border-color:" + c + '99">' +
        rate.toFixed(rate < 10 ? 1 : 0) + "%</span>"
          : '<span class="pill">' + ic("lock", 9) + req.pill + "</span>") +
      "</div>";
  }).join("");
  openModal(
    '<div class="dim tiny" style="margin-bottom:6px;line-height:1.45">La rareté fixe la puissance de base d\'un objet. ' +
      "Chaque palier demande un niveau de Forge minimum : monter la Forge ouvre les paliers, " +
      "monter sa Maîtrise améliore les chances à l\'intérieur de ceux déjà ouverts.</div>" +
    rows + forgePlanHTML(rates, lv) +
    '<div class="mute tiny center mt6">Forge niv.' + lv + " · " +
      orderFor("forge").filter((r) => rarityAllowed(r, lv, S)).length + " paliers sur " +
      orderFor("forge").length + " ouverts</div>" +
    '<div class="mt8">' + btn("Fermer", { cls: "ghost", small: true, act: "closeModal" }) + "</div>",
    "Raretés d\'équipement");
}
const FORGE_GOLD_BY_RARITY_V470 = {
  COMMUN:10, PEU_COMMUN:15, RARE:18, EPIQUE:33, HEROIQUE:45, MYTHIQUE:60,
  ARTEFACT:105, LEGENDAIRE:180, INFERNAL:300, IMMORTEL:450, DIVIN:650,
  ANCESTRAL:300
};
function forgeGoldRewardV470(s, rarity) {
  const base = Math.max(0, Number(FORGE_GOLD_BY_RARITY_V470[rarity]) || 0);
  return Math.max(0, Math.floor(base * goldMul(s)));
}
if (typeof window !== "undefined") {
  window.__srForgeGoldV470 = {
    version:470,
    baseByRarity:Object.assign({}, FORGE_GOLD_BY_RARITY_V470),
    reward:forgeGoldRewardV470,
    paidForgeOnly:true,
    globalGoldBonus:true
  };
}

/* GO209: laboratory-only candidate. */
function forgePendingGO209(){return S.forgeFlowGO208&&S.forgeFlowGO208.pending||[];}
function forgeBatchAllowedGO209(n){const max=Math.max(1,Math.floor(forgeBatch(S)||1)),wanted=Math.max(1,Math.floor(Number(n)||1));return [1,3,5,10].filter(x=>x<=max&&x<=wanted).pop()||1;}
const FORGE_TRAY_MAX362=24;
function forgeTrayMode362(){return window.__srPracticeRequested317===true;}
function forgeHasSpace362(){
 if(!forgeTrayMode362())return !forgePendingGO209().length;
 const allowance=treeSum(S,"forgeFree")>0?2:1;
 return forgePendingGO209().length+allowance<=FORGE_TRAY_MAX362;
}
let forgeTrayBeat362=null;
function forgeResumeGO209(){if(S.forge.autoForge&&forgeHasSpace362())scheduleAutoForge(1500);}
function forgeResolveGO209(id,action,sequence){
 if(saveLoadGuardV430.blocked)return {ok:false,reason:"save-blocked"};
 const r=ShadowreachForgeFlow.resolveDrop(S,id,action,Number(sequence));if(!r.ok)return r;
 let derived;
 try{r.state.power=computePower(r.state);derived=computeDerived(r.state);if(!Number.isFinite(r.state.power)||!Number.isFinite(derived.maxHP))throw Error("invalid-derived");}
 catch(_){return {ok:false,reason:"invalid-derived"};}
 const saved=forgeCheckpointGO214(r.state);if(!saved.ok)return saved;
 const before=Number(S.power||0);S=r.state;D=derived;dirty=false;
 const delta=Math.round(S.power-before);if(delta)queuePowerDelta(delta);
 scheduleRender();return r;
}
function forgeSummon(n) {
  if(saveLoadGuardV430.blocked||!forgeHasSpace362()||ShadowreachForgeFlow.inspect(S,true))return [];
  n=forgeBatchAllowedGO209(n);
  if(forgeTrayMode362()){
   const each=treeSum(S,"forgeFree")>0?2:1;
   n=Math.min(n,Math.floor((FORGE_TRAY_MAX362-forgePendingGO209().length)/each));
  }
  const snapshot=JSON.parse(JSON.stringify(S)),drops=[],results=[];
  let lifetimeUnlock = null;
  let failed=false;
  try { update((st) => {
    for (let i = 0; i < n; i++) {
      const cost = forgeCost(st.forge.level);
      if (st.minerai < cost) break;
      st.minerai -= cost;

      // One PAID forge = one permanent lifetime credit. The Tree's free bonus
      // result is deliberately created later and never increments this count.
      const masteryApi = window.__srForgeLifetimeMasteryV445;
      const beforeMastery = masteryApi && masteryApi.info ? masteryApi.info(st) : null;
      st.forge.summonCount += 1;
      st.forge.lifetimeCount = Math.max(0, Math.floor(Number(st.forge.lifetimeCount) || 0)) + 1;
      const afterMastery = masteryApi && masteryApi.info ? masteryApi.info(st) : null;
      if (beforeMastery && afterMastery && afterMastery.rank > beforeMastery.rank) {
        if (masteryApi.applyState) masteryApi.applyState(st);

        lifetimeUnlock = afterMastery;
      }

      const rates = gateForgeRates(
        getRates("forge", st.forge.level, st.ascension, starsOf(st, "forge")), st.forge.level);
      Object.keys(rates).forEach((r) => { if (!rarityAllowed(r, st.forge.level, st)) rates[r] = 0; });
      const rateSum = Object.values(rates).reduce((a,b) => a + (Number(b)||0), 0) || 1;
      Object.keys(rates).forEach((r) => { rates[r] = rates[r] / rateSum * 100; });
      const extra = Math.random() * 100 < treeSum(st, "forgeFree") ? 1 : 0;
      for (let k = 0; k <= extra; k++) {
        const rar = capRarityForForge(rollRarity(rates, orderFor("forge")), st.forge.level);
        const item = makeItem(SLOTS[Math.floor(Math.random() * SLOTS.length)], rar, st.forge.level);
        drops.push(item);
        const recycled=!forgeKeeps(st,rar);
        results.push({id:item.id,rarity:rar,slot:item.slot,weaponType:item.weaponType,power:item.power,free:k>0,recycled,gold:recycled?ShadowreachForgeFlow.salePrice(item):0});
      }
    }
    if(!drops.length)return;
    // All drops in a paid batch share the final mastery rank, including earlier rolls.
    const masteryApi=window.__srForgeLifetimeMasteryV445;
    if(lifetimeUnlock&&masteryApi&&typeof masteryApi.applyItem==="function"){
      for(const item of drops)masteryApi.applyItem(item,st);
    }
    if(!masteryApi||typeof masteryApi.statsFor!=="function")throw Error("forge-stat-authority-unavailable");
    const star=starMul(st,"forge"),pct=masteryApi.info(st).bonusPct;
    const campaignTier = window.__srPracticeRequested317 ? ShadowreachForgePrimaryGO230.campaignLootTier(st.recordFloor) : null;
    ShadowreachForgePrimaryGO230.apply(drops,st.equipped,(slot,rar,q)=>masteryApi.statsFor(slot,rar,q,star,pct),campaignTier);
    results.forEach((result,i)=>{result.power=drops[i].power;});
    const staged=ShadowreachForgeFlow.stageDrops(st,drops,it=>forgeKeeps(st,it.rarity),forgeTrayMode362()?{append:true,cap:FORGE_TRAY_MAX362}:undefined);
    if(!staged.ok){Object.assign(st,snapshot);results.length=0;failed=true;return;}
    Object.assign(st,staged.state);
    st.eventProgress.forge = (st.eventProgress.forge || 0) + results.length;
  }); } catch(e) {
    S=snapshot; refreshDerived(); results.length=0; failed=true;
    console.warn("forge batch rolled back",e); scheduleRender();
  }
  if(failed){toast("Forge annulée : résultat invalide.",false);return [];}
  if(results.length){
   const saved=forgeCheckpointGO214();
   if(!saved.ok){S=snapshot;refreshDerived();results.length=0;scheduleRender();toast("Forge annulée : sauvegarde de test non vérifiée.",false);return [];}
  }
  if(lifetimeUnlock)toast("Maîtrise équipement "+lifetimeUnlock.roman+" · +"+lifetimeUnlock.bonusPct+"% de base",true);
  return results;
}

/* tree-adjusted forge upgrade cost & duration. The cost branch is 5 levels of
   -5%, so -25% is the real ceiling; the old 70 cap was never reachable. */
const FORGE_COST_CUT_CAP = 25;
function forgeUpgCostFor(s) {
  // the family stores a negative per level; the discount is its magnitude
  const cut = Math.min(FORGE_COST_CUT_CAP, Math.abs(treeSum(s, "forgeCost")));
  return Math.max(1, Math.floor(forgeUpgradeCost(s.forge.level) * (1 - cut / 100)));
}
/* Section 11: past Forge 20 an upgrade takes a multiple of its normal time, by
   tier. A single lookup, so the tiers can never stack -- level 30 is x5 flat,
   not x3 then x5. forgeUpgradeTime is left exactly as it was: the multiplier is
   applied to what it returns, not folded into it. */
function forgeTimeTierMul(level) {
  return level >= 50 ? 9 : level >= 40 ? 7 : level >= 30 ? 5 : level >= 20 ? 3 : 1;
}
function forgeUpgTimeFor(s) {
  const normal = forgeUpgradeTime(s.forge.level) * forgeTimeTierMul(s.forge.level);
  // speed, like the research and hatch families: divide, do not shave
  return Math.max(0, Math.round(normal / (1 + treeSum(s, "forgeTime") / 100)));
}
function upgradeForge() {
  if (S.forge.level >= RULES.FORGE_MAX) return { ok: false, reason: "max" };
  if (S.forge.upgradeEnd > Date.now()) return { ok: false, reason: "busy" };
  const cost = forgeUpgCostFor(S);
  if (S.gold < cost) return { ok: false, reason: "gold" };
  const time = forgeUpgTimeFor(S);
  update((st) => {
    st.gold -= cost;
    if (time <= 0) st.forge.level += 1;
    else st.forge.upgradeEnd = Date.now() + time * 1000;
  });
  return { ok: true, instant: time <= 0 };
}
function collectForgeUpgrade() {
  update((s) => {
    if (!s.forge.upgradeEnd || Date.now() < s.forge.upgradeEnd) return;
    s.forge.level += 1; s.forge.upgradeEnd = 0;
  });
}
// Paint at pointer-down. This never calls a transaction or queues another batch.
// A small fixed particle emitter survives the home panel's DOM replacement.
const crystal300=(()=>{
  let last=-Infinity,burst=null,crystal=null;
  function hit(button,clientX,clientY){
    if(!button||document.hidden)return;
    const gem=button.querySelector('svg');
    if(!gem?.animate)return;
    const rect=button.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const x=clientX??rect.left+rect.width*.5,y=clientY??rect.top+rect.height*.40;
    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
    last=performance.now();
    crystal?.cancel();
    const frames=calm?[{filter:'brightness(1.45)'},{filter:'none'}]:[
      {transform:'scale(1.16,.65) rotate(-5deg)',filter:'brightness(2)'},
      {transform:'translateY(-8px) scale(.91,1.19) rotate(4deg)',filter:'brightness(1.4) drop-shadow(0 0 5px #18eaff)',offset:.29},
      {transform:'scale(1.07,.91) rotate(-2deg)',offset:.58},
      {transform:'scale(.98,1.04)',offset:.79},
      {transform:'scale(1)',filter:'none'}
    ];
    // A render can replace the button. Resume the same impact at its current
    // phase on the replacement instead of replaying it from the beginning.
    const options={duration:360,easing:'ease-out'};
    crystal=gem.animate(frames,options);
    const started=last;
    function follow(){
      const elapsed=performance.now()-started;
      if(started!==last||elapsed>=360)return;
      if(!crystal.effect?.target?.isConnected){
        const replacement=document.querySelector('#homeForge .strike279 svg');
        if(!replacement)return;
        crystal=replacement.animate(frames,{...options,delay:-elapsed});
      }
      requestAnimationFrame(follow);
    }
    requestAnimationFrame(follow);
    const fx=document.createElement('span');
    fx.className='impact300';fx.setAttribute('aria-hidden','true');
    fx.style.left=x+'px';fx.style.top=y+'px';
    if(burst)burst.remove();
    burst=fx;document.body.append(fx);
    const core=document.createElement('b');fx.append(core);
    core.animate([{opacity:1,transform:'scale(.65)'},{opacity:0,transform:calm?'scale(.7)':'scale(1.4)'}],150);
    if(!calm){
      function effect(name,frames,duration){
        const part=document.createElement('span');
        part.className=name;fx.append(part);
        part.animate(frames,{duration,easing:'ease-out'});
        return part;
      }
      effect('star302',[
        {opacity:1,transform:'scale(.35)'},
        {opacity:1,transform:'scale(1) rotate(14deg)',offset:.32},
        {opacity:0,transform:'scale(.2) rotate(32deg)'}
      ],230);
      const wave=effect('wave302',[
        {opacity:1,transform:'scale(.22)'},{opacity:.95,transform:'scale(1)',offset:.45},
        {opacity:0,transform:'scale(1.48)'}
      ],340);
      wave.style.left=(rect.left+rect.width/2-x)+'px';
      wave.style.top=(rect.top+rect.height*.66-y)+'px';
      for(let j=0;j<8;j++){
        const dx=(j-3.5)*17, altitude=38+(j*23)%40;
        effect('chip302',[
          {opacity:1,transform:'scale(.25)'},
          {opacity:1,transform:'translate('+dx*.7+'px,-'+altitude+'px) rotate('+dx*3+'deg)',offset:.46},
          {opacity:0,transform:'translate('+dx*1.35+'px,12px) rotate('+dx*7+'deg) scale(.5)'}
        ],430+j%3*32);
      }
    }
    if(!calm)for(let i=0;i<14;i++){
      const a=i*2.39996,r=24+(i*19)%34;
      const spark=document.createElement('i');fx.append(spark);
      const project=(distance,fall)=>'translate('+Math.cos(a)*distance+'px,'+(Math.sin(a)*distance*.82+fall)+'px) rotate('+a+'rad)';
      spark.animate([{opacity:1,transform:project(0,0)},{opacity:1,transform:project(r*.72,-4),offset:.42},
        {opacity:0,transform:project(r,7)+' scale(.25)'}],{duration:215+i%4*24,easing:'ease-out',fill:'forwards'});
    }
    setTimeout(()=>{fx.remove();if(burst===fx)burst=null},510);
  }
  window.addEventListener('pointerdown',e=>{
    if(!forgeTrayMode362()&&e.button===0&&e.isPrimary)hit(e.target.closest?.('#homeForge .strike279'),e.clientX,e.clientY);
  },{capture:true,passive:true});
  return auto=>{
    // A visual failure must never interrupt an accepted transaction.
    try{
      if(auto||performance.now()-last>550)hit(document.querySelector('#homeForge .strike279'));
    }catch(error){console.warn('Crystal feedback unavailable',error)}
  };
})();
function finishForge300(results, manualOrigin322=null){
  if(forgeTrayMode362()){
   const keep=results.find(item=>!item.recycled);
   forgeTrayBeat362={at:Date.now(),manual:manualOrigin322!==null,item:keep?.id||null};
   scheduleRender();
   return;
  }
  // Direct review for a manual Forge still on its original screen.
  // Auto, an open dialog, or leaving the screen keep the pending review button.
  const hasPending=forgePendingGO209().length>0;
  const directReview=manualOrigin322!==null&&manualOrigin322===route&&
    !document.hidden&&!document.getElementById("overlay");
  if(!hasPending||directReview)showForgeResult(results);
  scheduleRender();
}

/* Auto-Forge has its own persistent scheduler. It is deliberately independent
   from the result/filter logic: finding or keeping a wanted item must NEVER
   stop the loop. The scheduler keeps polling even when Minerai is temporarily
   insufficient, so passive/claimed Minerai can make it resume automatically. */
const FORGE_AUTO_FLOOR_335 = 10;
function forgeAutoUnlocked335(s){
 if(!window.__srPracticeRequested317)return Number(s?.level)>=10;
 return s?.practiceForgeAutoLegacy335===true || Number(s?.recordFloor)>FORGE_AUTO_FLOOR_335 ||
   !!s?.bossClears?.[String(FORGE_AUTO_FLOOR_335)];
}
function forgeAutoUnlockHint335(){
 if(!window.__srPracticeRequested317)return "Disponible au niveau 10 du héros.";
 return "Débloquée après le boss "+(window.__srCampaignStageLabel?.(FORGE_AUTO_FLOOR_335)||"1-10")+".";
}
let autoForgeTimer = null;
function scheduleAutoForge(delay){
 if(autoForgeTimer!==null||!forgeHasSpace362()||saveLoadGuardV430.blocked||!forgeAutoUnlocked335(S))return;
 autoForgeTimer=setTimeout(()=>{autoForgeTimer=null;if(!S.forge.autoForge||!forgeHasSpace362()||saveLoadGuardV430.blocked||!forgeAutoUnlocked335(S))return;
 try{if(!forgeAnim&&S.minerai>=forgeCost(S.forge.level)){const r=forgeSummon(forgeBatchAllowedGO209(S.forge.autoBatch));if(r.length){if(!forgeTrayMode362())crystal300(true);finishForge300(r);}}}
 finally{if(S.forge.autoForge&&forgeHasSpace362())scheduleAutoForge(1500);}
 },Math.max(0,delay==null?1500:delay));
}
function toggleAutoForge() {
  if(window.__srPracticeRequested317&&!S.forge.autoForge&&!forgeAutoUnlocked335(S)){
    toast(forgeAutoUnlockHint335(),false);return false;
  }
  update((s) => { s.forge.autoForge = !s.forge.autoForge; });
  if (S.forge.autoForge) scheduleAutoForge(0);
  else if (autoForgeTimer !== null) { clearTimeout(autoForgeTimer); autoForgeTimer = null; }
}

/* ------------------------------ filtre de Forge ------------------------------
   Section 14. Mass forging buries the bag in Commun. The filter lets the player
   name the rarities worth keeping; everything else is recycled the moment it is
   struck, for the same Poussiere the Inventory would have paid.

   It is off by default and every rarity starts kept, so nothing is ever
   destroyed until the player asks for it. It applies to whatever the Forge
   produces -- the x20, the single press, and the automatic forge alike, since
   the point is not to have to sort afterwards. */
function forgeFilterOn(s) { return !!s.forge.filter; }
function forgeKeeps(s, rar) { return !forgeFilterOn(s) || s.forge.keep[rar] !== false; }
function forgeDiscarded(s) { return orderFor("forge").filter((r) => s.forge.keep[r] === false); }
function toggleForgeFilter() {
  update((s) => { s.forge.filter = !s.forge.filter; });
}
function toggleForgeKeep(rar) {
  update((s) => {
    const next = s.forge.keep[rar] === false;
    // refuse to let the filter throw away everything: one rarity must remain
    if (!next && orderFor("forge").every((r) => r === rar || s.forge.keep[r] === false)) return;
    s.forge.keep[rar] = next;
  });
}
function setForgeKeepAll(v) {
  update((s) => { orderFor("forge").forEach((r) => { s.forge.keep[r] = v; }); });
}

/* Section 13: a batch plays ONE animation and then produces everything at once.
   forgeAnim holds the batch that is in flight; while it is set, a second press
   is ignored, so a x20 can never become twenty animations. Nothing is rolled until it finishes -- the pieces
   are generated together, at the end. */
const FORGE_ANIM_MS = 2000;
let forgeAnim = null;
function forgeAnimActive() { return !!forgeAnim; }
function startForgeBatch(n) {
  if(saveLoadGuardV430.blocked)return false;
  if(!forgeHasSpace362()){if(forgeTrayMode362())toast("Plateau plein : examine une pièce.");else showForgeResult([]);return false;}
  if(forgeAnim)return false;
  const count=forgeBatchAllowedGO209(n);
  if (S.minerai < forgeCost(S.forge.level)) { toast("Minerai insuffisant"); return false; }
  const duration=forgeTrayMode362()?620:FORGE_ANIM_MS;
  const mine = { n: count, until: Date.now() + duration, duration, manualOrigin322: route };
  forgeAnim = mine;
  if(!forgeTrayMode362())crystal300(false);
  scheduleRender();
  setTimeout(() => {
    // if this batch was cleared or replaced meanwhile, it produces nothing
    if (forgeAnim !== mine) return;
    forgeAnim = null;
    const r = forgeSummon(mine.n);
    if (r.length) finishForge300(r,mine.manualOrigin322); else if(S.minerai<forgeCost(S.forge.level))toast("Minerai insuffisant");
    scheduleRender();
  }, duration);
  return true;
}

function equipItem(id){return false;}
function unequipItem(slot){return false;}
/* What a piece is worth as Poussiere. The Inventory and the Forge filter must
   pay the same, so the formula lives here and takes the state it reads. */
function dustValue(s, it) { return 0; } // compatibility only; direct forge sale owns all prices
function recycleItem(id){return 0;}
/* V456 fallback: Equipment Mastery rank and Dust enhancement level are
   separate. Dust economy reads upgradeLevel only. */
function itemUpgradeCost(it) { return Math.round(30 + equipmentUpgradeLevel(it) * 18); }
function itemUpgradePreview(it) {
  if (!it) return { label:"Stat", current:0, next:0, gain:0 };
  const anchorLevel = it.upgradeBaseLevel || 0;
  const steps = Math.max(0, equipmentUpgradeLevel(it) + 1 - anchorLevel);
  let current, next, label;
  if (it.baseDamage) {
    current = Number(it.damage || 0);
    next = Math.round(Number(it.baseDamage || 0) * (1 + steps * 0.03) * 100) / 100;
    label = "ATQ";
  } else {
    current = Number(it.hp || 0);
    next = Math.round(Number(it.baseHp || 0) * (1 + steps * 0.03) * 100) / 100;
    label = "PV";
  }
  return { label, current, next, gain: Math.round((next - current) * 100) / 100 };
}
/* Canonical late authority moves risk to Dust enhancement +25; this fallback
   only guarantees a safe pre-authority value during boot. */
function itemUpgradeChance(it) {
  const lv = equipmentUpgradeLevel(it);
  if (lv < 25) return 100;
  return Math.max(5, 95 - 5 * Math.floor((lv - 25) / 2));
}
const itemSealPlan = {};
function itemSealCount(id) { return Math.max(0, itemSealPlan[id] || 0); }
function upgradeItem(id){return {ok:false,reason:"retired"};}

function summonSkill(n) {
  const results = [];
  update((s) => {
    // "Double invocation": one paid summon, a chance at a second free result.
    // Mastery still advances once per PAID summon — the tree never speeds the gauge.
    const dblChance = treeSum(s, "skillFree");
    for (let i = 0; i < n; i++) {
      const sc = skillSummonCost(s);
      if (s.eclat < sc) break;
      s.eclat -= sc;
      const rolls = Math.random() * 100 < dblChance ? 2 : 1;
      for (let r = 0; r < rolls; r++) {
        const rates = getRates("skill", s.skillMastery.level, s.ascension, starsOf(s, "skill"));
        let rar = rollRarity(rates);
        // Starter protection: the player now starts with 0 Éclat and must first earn
        // them in Raid Compétence. Its level-1 reward (75) finances exactly three
        // paid summons at the 25-Éclat base price. While Maîtrise is still 0,
        // those first summons prioritise missing Common skills until the player
        // owns three different skills. This prevents a duplicate roll from
        // blocking the 3 active slots/tutorial without giving free starter currency.
        const ownedIds = new Set(Object.keys(s.skills || {}));
        const starterMissing = (SKILLS_BY_RARITY.COMMUN || []).filter((d) => !ownedIds.has(d.id));
        let def = null;
        if (ownedIds.size < 3 && s.skillMastery.level === 0 && starterMissing.length) {
          rar = "COMMUN";
          def = starterMissing[Math.floor(Math.random() * starterMissing.length)];
        } else {
          // a tier can legitimately be empty of skills; step down rather than fail
          let ri = RARITY_ORDER.indexOf(rar);
          while (ri > 0 && !(SKILLS_BY_RARITY[rar] || []).length) { ri -= 1; rar = RARITY_ORDER[ri]; }
          const pool = SKILLS_BY_RARITY[rar] || SKILL_DEFS;
          def = pool[Math.floor(Math.random() * pool.length)];
        }
        const existing = s.skills[def.id];
        if (existing) {
          const beforeLevel = existing.level;
          const beforeGlobalPower = computePower(s);
          const need = skillDupesNeeded(existing.level);
          existing.count += 1;
          if (existing.count >= need && existing.level < RULES.SKILL_MAX_LEVEL) {
            existing.count -= need;
            existing.level += 1;
          }
          const leveled = existing.level > beforeLevel;
          const afterGlobalPower = leveled ? computePower(s) : beforeGlobalPower;
          results.push({
            id: def.id, rarity: rar, dup: true,
            beforeLevel, afterLevel: existing.level, leveled,
            count: existing.count,
            need: existing.level < RULES.SKILL_MAX_LEVEL ? skillDupesNeeded(existing.level) : 0,
            levelPowerPct: leveled ? 20 : 0,
            globalPowerGain: leveled ? Math.max(0, Math.round(afterGlobalPower - beforeGlobalPower)) : 0
          });
        } else {
          s.skills[def.id] = { level: 1, count: 0 };
          const empty = s.skillSlots.slice(0, skillSlotCount(s)).indexOf(null);
          if (empty >= 0) s.skillSlots[empty] = def.id;
          results.push({ id: def.id, rarity: rar, dup: false });
        }
      }
      s.skillMastery.count += 1; s.skillMastery.progress += 1;
      const mreq = masteryReq(s.skillMastery.level);
      if (s.skillMastery.progress >= mreq && s.skillMastery.level < RULES.MASTERY_MAX) {
        s.skillMastery.progress -= mreq; s.skillMastery.level += 1;
      }
    }
  }, { suppressPowerDelta: true });
  /* V405 · Duplicate skill level-ups own the centered green Power feedback.
     Newly unlocked skills do not create a misleading summon Power popup. */
  results.levelUpPowerDelta = results
    .filter((r) => r && r.leveled)
    .reduce((sum, r) => sum + Math.max(0, Number(r.globalPowerGain) || 0), 0);
  return results;
}
function skillEquipPowerPreview(slotIdx, skillId, state) {
  const s = state || S;
  const before = Math.round(Number(s.power || computePower(s) || 0));
  const slots = (s.skillSlots || []).slice();
  const idx = Math.max(0, Math.min(slots.length - 1, Math.floor(Number(slotIdx) || 0)));
  if (skillId) {
    for (let i = 0; i < slots.length; i++) if (slots[i] === skillId) slots[i] = null;
  }
  const previousId = slots[idx] || null;
  slots[idx] = skillId || null;
  const after = Math.round(Number(computePower(Object.assign({}, s, { skillSlots: slots })) || 0));
  return { before, after, delta: after - before, slotIdx: idx, previousId, skillId: skillId || null };
}
function equipSkill(slotIdx, skillId) {
  if(window.__srPracticeRequested317 && (!Number.isInteger(slotIdx)||slotIdx<0||slotIdx>=skillSlotCount(S)||skillId&&!(S.skills[skillId]&&SKILL_BY_ID[skillId])))return null;
  const preview = skillEquipPowerPreview(slotIdx, skillId, S);
  update((s) => {
    if (skillId) s.skillSlots = s.skillSlots.map((x) => (x === skillId ? null : x));
    s.skillSlots[preview.slotIdx] = skillId || null;
  });
  return {
    before: preview.before,
    after: Math.round(Number(S.power) || 0),
    delta: Math.round((Number(S.power) || 0) - preview.before),
    slotIdx: preview.slotIdx,
    previousId: preview.previousId,
    skillId: skillId || null,
    replaced: !!preview.previousId && preview.previousId !== (skillId || null)
  };
}

/* An egg is hatching when it carries a hatchEnd, and stored when it does not.
   Hatch slots limit simultaneous timers only. Stored eggs never start by themselves. */
function eggIsHatching(e) { return !!e && e.hatchEnd > 0; }
function eggsHatching(s) { return s.eggs.filter(eggIsHatching); }
function eggsStored(s) { return s.eggs.filter((e) => !eggIsHatching(e)); }
function eggByActionIdGO157(s,id){
 if(id===null||id===undefined||!Array.isArray(s.eggs))return null;
 const matches=s.eggs.filter(e=>e&&e.id!=null&&String(e.id)===String(id));
 return matches.length===1?matches[0]:null;
}
function eggStartReasonGO157(s,id){
 const e=eggByActionIdGO157(s,id);
 if(!e)return "Œuf introuvable ou identifiant en double";
 if(eggIsHatching(e))return "Cet œuf est déjà en éclosion";
 if(eggsHatching(s).length>=s.eggSlots)return "Tous les emplacements sont occupés";
 const secs=EGG_TIMERS[e.rarity]/hatchSpeedFor(s,e.rarity);
 return Number.isFinite(secs)&&secs>0?null:"Durée d’éclosion invalide";
}
function startEgg(id) {
  let ok = false;
  update((s) => {
    if (eggStartReasonGO157(s,id)) return;
    const e = eggByActionIdGO157(s,id);
    const secs = EGG_TIMERS[e.rarity] / hatchSpeedFor(s, e.rarity);
    e.hatchEnd = Date.now() + secs * 1000;
    ok = true;
  });
  return ok;
}
function summonEgg(n) {
  const results = [];
  update((s) => {
    // "Double Œuf": one paid summon may yield 2 EGGS. Every egg produced now
    // counts for Familiar Mastery, including the free second egg.
    const dblChance = treeSum(s, "eggFree");
    s.petMastery.bonusCount = Math.max(0, Number(s.petMastery.bonusCount) || 0);
    for (let i = 0; i < n; i++) {
      if (s.essence < PET_SUMMON_COST) break;
      s.essence -= PET_SUMMON_COST;
      const eggsToMake = Math.random() * 100 < dblChance ? 2 : 1;
      for (let e = 0; e < eggsToMake; e++) {
        const rates = getRates("pet", s.petMastery.level, s.ascension, starsOf(s, "pet"));
        const rar = rollRarity(rates, PET_RARITY_ORDER);
        const egg = { id: rid(), rarity: rar, species: randSpecies(), element: randElement(), hatchEnd: 0 };
        s.eggs.push(egg);
        results.push({ id: egg.id, rarity: rar, species: egg.species, element: egg.element, free: e > 0 });
      }
      // Keep count as PAID summons for economy/history; progress follows real eggs.
      s.petMastery.count += 1;
      const credited = addMasteryCredits(s.petMastery, eggsToMake);
      if (eggsToMake > 1) s.petMastery.bonusCount += Math.min(eggsToMake - 1, credited);
    }
  });
  return results;
}
function eggCollectReasonGO165(s,id,now){
 const egg=eggByActionIdGO157(s,id);
 if(!egg)return "Œuf introuvable ou identifiant en double";
 if(!eggIsHatching(egg))return "Cet œuf n’est pas encore en éclosion";
 if(!Number.isFinite(Number(egg.hatchEnd)))return "Durée d’éclosion invalide";
 if(now<Number(egg.hatchEnd))return "Éclosion encore en cours";
 return null;
}
function collectEgg(id) {
  if(eggCollectReasonGO165(S,id,Date.now()))return false;
  let collected=false;
  update((s) => {
    const egg = eggByActionIdGO157(s,id);
    if (!egg || eggCollectReasonGO165(s,id,Date.now())) return;
    s.eggs = s.eggs.filter((e) => e !== egg);
    const pet = { id: rid(), rarity: egg.rarity, level: 0, applesInvested: 0,
      species: egg.species || randSpecies(), element: egg.element || randElement(),
      name: ("Familier " + (PET_RARITY_ORDER.indexOf(egg.rarity) >= 3 ? "Élite" : "")).trim() };
    s.pets.push(pet);
    if (!s.activePetId) s.activePetId = pet.id;
    s.eventProgress.hatch = (s.eventProgress.hatch || 0) + 1;
    if(window.__srPracticeRequested317)s.practiceEggsHatched331=(Number(s.practiceEggsHatched331)||0)+1;
    collected=true;
    // slot is now free; stored eggs remain waiting for a manual choice
  });
  return collected;
}
/* Fusion is instant. The most advanced familiar is the core: its level,
   species and element survive. Only the required extra copies are consumed,
   starting with the least upgraded, so Apple investment is never discarded. */
function petFusionPlanGO264(state, rarity) {
  const idx=PET_RARITY_ORDER.indexOf(rarity), need=petFuseNeed(rarity);
  const team=petTeamIdsGO123(state), protectedIds=new Set(team.slice(1));
  const matching=state.pets.filter(p=>p.rarity===rarity);
  const protectedPets=matching.filter(p=>protectedIds.has(p.id));
  const pool=matching.filter(p=>!protectedIds.has(p.id)).sort((a,b)=>
    (b.level||0)-(a.level||0)||petAppleInvestment(b)-petAppleInvestment(a));
  const valid=!!need&&idx>=0&&idx<PET_RARITY_ORDER.length-1;
  const core=valid&&pool.length>=need?pool[0]:null;
  const extras=core?pool.slice(1).sort((a,b)=>petAppleInvestment(a)-petAppleInvestment(b)||
    (a.level||0)-(b.level||0)).slice(0,need-1):[];
  const consumed=core?[core,...extras]:[], nextRarity=valid?PET_RARITY_ORDER[idx+1]:null;
  const principalConsumed=consumed.some(p=>p.id===state.activePetId);
  const signature=JSON.stringify([rarity,nextRarity,team,consumed.map(p=>[p.id,p.species,p.element,p.level,p.applesInvested])]);
  return {valid,need,available:pool.length,protectedPets,core,extras,consumed,nextRarity,principalConsumed,signature};
}
function fusePets(rarity) {
  const plan=petFusionPlanGO264(S,rarity);
  if (!plan.valid) return { ok: false, refund: 0 };
  if (!plan.core) return { ok: false, refund: 0, reason: 'supports-protected' };
  let appleRefund = 0;
  update((st) => {
    const {core,extras,consumed,nextRarity}=plan;
    const eaten = consumed.map((p) => p.id);
    appleRefund = extras.reduce((sum, p) => sum + petAppleInvestment(p), 0);
    st.apples = (st.apples || 0) + appleRefund;
    st.pets = st.pets.filter((p) => eaten.indexOf(p.id) < 0);
    const np = { id: rid(), rarity: nextRarity,
      level: Math.min(core.level || 0, petMaxLevel(nextRarity)),
      applesInvested: petAppleInvestment(core),
      species: core.species || randSpecies(), element: core.element || randElement(),
      name: core.name || "Familier Fusionné" };
    st.pets.push(np);
    if (eaten.indexOf(st.activePetId || "") >= 0) st.activePetId = np.id;
    st.supportPetIdsGO123=petTeamIdsGO123(st).slice(1);
    st.eventProgress.hatch = (st.eventProgress.hatch || 0) + 1;
  });
  return { ok: true, refund: appleRefund };
}
/* internal upgrade inside a rarity, paid in Apples */
function upgradePet(id) {
  const pet = S.pets.find((p) => p.id === id);
  if (!pet) return false;
  const lv = pet.level || 0;
  if (lv >= petMaxLevel(pet.rarity)) return false;
  const cost = petUpgradeCost(pet.rarity, lv);
  if ((S.apples || 0) < cost) return false;
  update((st) => {
    const p = st.pets.find((x) => x.id === id);
    if (!p) return;
    const invested = petAppleInvestment(p);
    st.apples -= cost;
    p.level = (p.level || 0) + 1;
    p.applesInvested = invested + cost;
  });
  return true;
}
function setActivePet(id) { if(!(S.pets||[]).some(p=>p&&p.id===id))return false; if(petTeamIdsGO123(S)[0]===id)return true;update(s=>petTeamSetGO123(s,id,0));return true; }
function buyEggSlot() {
  if (!heroFeatureUnlockedGO120(S,"eggSlot") || S.eggSlotGemBought || S.eggSlots >= RULES.EGG_SLOT_MAX || S.gems < 300) return false;
  update((st) => {
    st.gems -= 300;
    st.eggSlotGemBought = true;
    st.eggSlots = Math.min(RULES.EGG_SLOT_MAX, st.eggSlots + 1);
  });
  return true;
}

function watchAdForKey() {
  if (S.universalKeys >= RULES.UNIVERSAL_KEY_CAP || S.adKeysToday >= RULES.UNIVERSAL_KEY_DAILY) return false;
  update((st) => {
    st.universalKeys = Math.min(RULES.UNIVERSAL_KEY_CAP, st.universalKeys + 1);
    st.adKeysToday += 1;
  });
  return true;
}

/* apply the payload of one tree level — called on instant and on collect */
function applyTreeLevel(st, node) {
  st.tree.levels[node.id] = (st.tree.levels[node.id] || 0) + 1;
  if (node.effect === "eggSlot") {
    st.eggSlots = Math.min(RULES.EGG_SLOT_MAX, st.eggSlots + 1);
  }
  // raidKey grants an unassigned daily key; the player picks the raid later
}
function startResearch(id) {
  const node = TREE_BY_ID[id];
  if (!node || S.tree.active) return false;
  const lv = treeLv(S, id);
  if (lv >= node.max || !treeReqOk(S, node) || !treeAfford(S, node)) return false;
  const price = treeNextCost(S, node);
  update((st) => {
    st.pe -= price.amount;
    const t = treeTime(st, node, lv + 1);
    if (t <= 0) {
      applyTreeLevel(st, node);
    } else {
      st.tree.active = id;
      st.tree.activeLevel = lv + 1;
      st.tree.activeEnd = Date.now() + t * 1000;
    }
  });
  return true;
}
function collectResearch() {
  update((s) => {
    if (!s.tree.active || Date.now() < s.tree.activeEnd) return;
    const node = TREE_BY_ID[s.tree.active];
    s.tree.active = null; s.tree.activeLevel = 0; s.tree.activeEnd = 0;
    if (node) applyTreeLevel(s, node);
  });
}
/* assign / unassign one of the tree's bonus daily raid keys */
function assignRaidKey(raid, delta) {
  if (!RAID_IDS.includes(raid)) return false;
  const cur = (S.raidKeyAlloc || {})[raid] || 0;
  if (delta > 0 && raidKeyFree(S) <= 0) return false;
  if (delta < 0 && cur <= 0) return false;
  update((st) => { st.raidKeyAlloc[raid] = ((st.raidKeyAlloc[raid] || 0) + delta); });
  return true;
}
/* GO130 experimental rune bridge; legacy inbox never used to shorten timers. */
function runeViewGO130(s){
 const api=window.ShadowreachRuneEconomyGO129;
 if(!api)return null;
 try{return {...api.reconcile(s),runeEfficiencyGO130:1+Math.max(0,Number(treeSum(s,"accel"))||0)/100};}
 catch(_){return null;}
}
function grantRunesGO130(s,key,qty){
 const api=window.ShadowreachRuneEconomyGO129;
 try{const next=api.grant(s,key,qty);s.accels=next.accels;s.runesGO129=next.runesGO129;return true;}
 catch(_){ // Preserve earned awards in the old inbox on any conversion failure.
  s.accels=s.accels||{};s.accels[key]=(s.accels[key]||0)+qty;return false;
 }
}
function runeRewardLabelGO130(key,qty){
 try{return window.ShadowreachRuneEconomyGO129.rewardLabel(key,qty);}catch(_){return qty+" récompense(s) historique(s)";}
}
function completeRunesGO130(target,expectedEnd,payment,now){
 if(saveLoadGuardV430.blocked)return null;
 const view=runeViewGO130(S);if(!view)return null;
 const result=window.ShadowreachRuneEconomyGO129.complete(view,target,expectedEnd,payment,now);
 if(!result)return null;
 // Revalidate inside mutation; do not copy the temporary efficiency field.
 let settled=null;
 update(st=>{
  const fresh=runeViewGO130(st);if(!fresh)return;
  settled=window.ShadowreachRuneEconomyGO129.complete(fresh,target,expectedEnd,payment,now);
  if(!settled)return;
  st.accels=settled.state.accels;st.runesGO129=settled.state.runesGO129;
  if(target.type==="forge")st.forge.upgradeEnd=now;
  else if(target.type==="tree")st.tree.activeEnd=now;
  else st.eggs=settled.state.eggs;
 });
 return settled;
}

/* GO151: rubies finish an entire running timer. Provisional rate:
   one Ruby per started hour of actual remaining time. No leaf stock or
   rune reconciliation is needed for this independent payment method. */
const RUBY_FINISH_MS_GO151=3600000;
function rubyTimerGO151(s,target){
 if(!s||!target)return null;
 if(target.type==="forge"&&s.forge)return {owner:s.forge,key:"upgradeEnd",identity:"forge:"+s.forge.level};
 if(target.type==="tree"&&s.tree&&s.tree.active)return {owner:s.tree,key:"activeEnd",identity:"tree:"+s.tree.active+":"+s.tree.activeLevel};
 if(target.type==="egg"&&typeof target.id==="string"&&Array.isArray(s.eggs)){
  const matches=s.eggs.filter(e=>e&&e.id===target.id);
  if(matches.length===1)return {owner:matches[0],key:"hatchEnd",identity:"egg:"+target.id};
 }
 return null;
}
function rubyFinishQuoteGO151(s,target,now){
 const timer=rubyTimerGO151(s,target);
 if(!timer||!Number.isSafeInteger(now)||now<1)return null;
 const end=timer.owner[timer.key];
 // Hatch and research speed multipliers can produce fractional millisecond deadlines.
 if(!Number.isFinite(end)||end>Number.MAX_SAFE_INTEGER||end<=now)return null;
 const cost=Math.ceil((end-now)/RUBY_FINISH_MS_GO151);
 return {end,identity:timer.identity,cost,affordable:Number.isSafeInteger(s.gems)&&s.gems>=cost};
}
function applyRubyFinishGO151(s,target,expected,now){
 const q=rubyFinishQuoteGO151(s,target,now);
 if(!q||!expected||q.end!==expected.end||q.identity!==expected.identity||q.cost!==expected.cost||!q.affordable)return null;
 const timer=rubyTimerGO151(s,target);
 s.gems-=q.cost;timer.owner[timer.key]=now;
 return {cost:q.cost};
}
function rubyFinishTargetGO151(id){
 return id==="forge"||id==="tree"?{type:id}:typeof id==="string"&&id.startsWith("egg:")?{type:"egg",id:id.slice(4)}:null;
}
function completeRubyFinishGO151(target,expected,now){
 if(saveLoadGuardV430.blocked)return null;
 const timer=rubyTimerGO151(S,target),q=rubyFinishQuoteGO151(S,target,now);
 if(!timer||!q||!expected||q.end!==expected.end||q.identity!==expected.identity||q.cost!==expected.cost||!q.affordable)return null;
 const balance=S.gems,end=timer.owner[timer.key],lastSeen=S.lastSeen;
 let result=null;
 update(s=>{result=applyRubyFinishGO151(s,target,expected,now);});
 if(!result)return null;
 if(!SMOKE&&saveNow()!==true){
  S.gems=balance;timer.owner[timer.key]=end;S.lastSeen=lastSeen;dirty=true;refreshDerived();scheduleRender();return null;
 }
 return result;
}

function useAccelerator(target,key){return false;} // retired legacy spend path

/* Rebirth is retired. Compatibility stubs prevent old routes or imported
   saves from mutating progression if a legacy layer calls these names. */
function floorAfterRebirth(s) { return Math.max(1, Number(s && s.floor) || 1); }
function canRebirth() { return false; }
function doRebirth() { return 0; }
function buyRebirth() { return false; }

function applyHeroAscensionGO121(s,expectedStage,won,keyCap){
  const plan=heroAscensionPlanGO121(s);
  if(won!==true||!plan||!plan.ready||plan.stage!==expectedStage)return false;
  const gems=ASCENSION_GEMS[plan.stage];
  s.ascension=plan.stage+1;
  s.gems+=gems;
  grantRunesGO130(s,'a30',2);
  RAID_IDS.forEach(r=>{s.raids[r].keys=Math.min(keyCap(s,r),s.raids[r].keys+2);});
  // Preserve all historical level/XP/stat fields. An old eligibility flag
  // cannot be reused at another stage after any successful ascension.
  s.legacyHeroAscensionUsedGO120=true;
  s.ascensionAvailable=false;
  return true;
}
function doAscension(expectedStage,won) {
  const plan=heroAscensionPlanGO121(S);
  if(won!==true||!plan||!plan.ready||plan.stage!==expectedStage)return false;
  let applied=false;
  update(s=>{applied=applyHeroAscensionGO121(s,expectedStage,won,raidKeyCapFor);});
  return applied;
}

function eventDone(id) {
  const p = S.eventProgress;
  if (id === "login") return true;
  if (id === "floors") return (p.floors || 0) >= 5;
  if (id === "forge") return (p.forge || 0) >= 3;
  if (id === "hatch") return (p.hatch || 0) >= 2;
  if (id === "hard") return (p.hard || 0) >= 1;
  if (id === "mission") return ["login", "floors", "forge", "hatch"].every((k) => S.eventClaims[k]);
  return false;
}
function claimEvent(id) {
  update((s) => {
    if (s.eventClaims[id]) return;
    const m = EVENT_MISSIONS.find((x) => x.id === id);
    const prog = s.eventProgress;
    if (id === "floors" && (prog.floors || 0) < 5) return;
    if (id === "forge" && (prog.forge || 0) < 3) return;
    if (id === "hatch" && (prog.hatch || 0) < 2) return;
    if (id === "hard" && (prog.hard || 0) < 1) return;
    if (id === "mission" && !["login", "floors", "forge", "hatch"].every((k) => s.eventClaims[k])) return;
    s.eventClaims[id] = true;
    const map = { a1x3: ["a1", 3], a1x5: ["a1", 5], a5x3: ["a5", 3], a5x2: ["a5", 2], a15x1: ["a15", 1], a30x1: ["a30", 1] };
    const pair = map[m.accel];
    grantRunesGO130(s,pair[0],pair[1]);
  });
}

function spendGems(amount, cb) {
  if (S.gems < amount) return false;
  update((st) => { st.gems -= amount; cb(st); });
  return true;
}

function cancelForgeWorkGO211(){
 if(autoForgeTimer!==null){clearTimeout(autoForgeTimer);autoForgeTimer=null;}
 forgeAnim=null;
}
function freshPracticeProfile337(){
 const s=defaultState("Partie test");
 s.playerName="Partie test";s.shadowreachPractice317=true;
 s.migrations={...(s.migrations||{}),campaign800V322:true};
 s.practiceForgeAutoLegacy335=false;
 return s;
}
let practiceResetDeparting337=false;
function restartPractice337(){
 if(!PRACTICE_GO317||!forgeLabOwnerGO215||practiceResetDeparting337||
    saveLoadGuardV430.blocked||!window.ShadowreachPractice317?.valid(S))return false;
 try{
  const fresh=ShadowreachForgeFlow.migrateLegacy(freshPracticeProfile337());
  if(!fresh.ok || !window.ShadowreachPractice317.valid(fresh.state))return false;
  applyDailyReset(fresh.state);
  fresh.state.power=computePower(fresh.state);
  const next=computeDerived(fresh.state);
  if(!Number.isFinite(fresh.state.power)||!Number.isFinite(next?.maxHP))return false;
  // The owned practice journal verifies both the expected old value and the
  // written candidate. The active profile is swapped only upon its success.
  const committed=forgeCheckpointGO214(fresh.state);
  if(!committed.ok)return false;
  practiceResetDeparting337=true;
  cancelForgeWorkGO211();
  combat=null;rewardAcc.gold=0;rewardAcc.exp=0;
  S=fresh.state;D=next;dirty=false;
 }catch(_){return false;}
 stopFreshnessForDeparture320();
 location.reload();
 return true;
}
function resetGame() {
  if(PRACTICE_GO317||LAB_CUTOVER_GO222)return false; // Preserve the imported rehearsal and its original.
  cancelForgeWorkGO211();
  if(saveLoadGuardV430.blocked)return false;
  const fresh=ShadowreachForgeFlow.migrateLegacy(defaultState("Héros"));
  if(!fresh.ok)return false;
  fresh.state.migrations={...(fresh.state.migrations||{}),campaign800V322:true};
  fresh.state.power=computePower(fresh.state);
  const saved=forgeCheckpointGO214(fresh.state);if(!saved.ok)return false;
  S=fresh.state;
  S.power = computePower(S);
  refreshDerived();
  offlineRecap = null;
  startCampaign();
  scheduleRender();
  return true;
}

/* V504 · Exact test-time simulation. The 9 h button and the 1 day button use
   the same path, so timers, Autonomy and the displayed "Jour" cannot drift. */
/* GO157: private, explicit test-preview opt-in; regular play remains unchanged. */
function timerTestEnabledGO157(){
 const pagesTest=location.hostname==="abga0102-cpu.github.io"&&(location.pathname==="/shadowrealm-test/"||location.pathname==="/shadowrealm-test"||location.pathname==="/shadowrealm-test/index.html");
 return SMOKE||(window.__srTimerTestPreviewGO157===true&&(location.hostname==="shadowreach-test-mobile-ccercle.vercel.app"||pagesTest||new URLSearchParams(location.search).get("testTimers")==="1"));
}
function prepareTimerTestGO157(){
 if(!timerTestEnabledGO157()||saveLoadGuardV430.blocked)return false;
 if(SMOKE)return true;
 try{
  const key="shadowreach.save.pretest.go157";
  if(localStorage.getItem(key)===null){const raw=JSON.stringify(S);localStorage.setItem(key,raw);if(localStorage.getItem(key)!==raw)return false;}
  return true;
 }catch(_){return false;}
}
function researchTimeRemainingGO157(s,now){
 const end=s&&s.tree&&s.tree.active?s.tree.activeEnd:0;
 return Number.isFinite(end)&&end>now?end-now:0;
}
function simulateResearchGO157(){
 if(!prepareTimerTestGO157())return false;
 const now=Date.now(),remaining=researchTimeRemainingGO157(S,now);
 if(!remaining)return false;
 const previous=S.tree.activeEnd,lastSeen=S.lastSeen;
 S.tree.activeEnd=now;dirty=true;
 if(!SMOKE&&saveNow()!==true){S.tree.activeEnd=previous;S.lastSeen=lastSeen;dirty=true;return false;}
 scheduleRender();return true;
}
function simulateTimeHours(hours) {
  if(!timerTestEnabledGO157()||saveLoadGuardV430.blocked)return {ok:false,hours:0};
  const h = Math.max(0, Math.min(24, Number(hours) || 0));
  if (!(h > 0)||!prepareTimerTestGO157()) return { ok: false, hours: 0 };
  const ms = h * 60 * 60 * 1000;
  const now = Date.now();

  S.simulatedMs = Math.max(0, Number(S.simulatedMs) || 0) + ms;

  if (S.tree && S.tree.active && Number(S.tree.activeEnd) > now) {
    S.tree.activeEnd = Math.max(now, Number(S.tree.activeEnd) - ms);
  }
  if (Array.isArray(S.eggs)) {
    S.eggs.forEach((egg) => {
      if (egg && eggIsHatching(egg) && Number(egg.hatchEnd) > now) {
        egg.hatchEnd = Math.max(now, Number(egg.hatchEnd) - ms);
      }
    });
  }
  if (S.forge && Number(S.forge.upgradeEnd) > now) {
    S.forge.upgradeEnd = Math.max(now, Number(S.forge.upgradeEnd) - ms);
  }

  harvestAdvance(S, h * 3600);
  S.lastSeen = now;

  const virtualNow = simulatedNow(S, now);
  applyDailyReset(S, virtualNow);

  try {
    if (window.__srMegaRewardsV329 && typeof window.__srMegaRewardsV329.grantWeeklyAt === "function") {
      window.__srMegaRewardsV329.grantWeeklyAt(virtualNow);
    }
  } catch (_) {}

  S.power = computePower(S);
  refreshDerived();
  dirty = true;
  saveNow();
  scheduleRender();
  return { ok: true, hours: h, day: simulatedDayCount(S, now), simulatedMs: S.simulatedMs };
}

/* -------- boot -------- */
function boot() {
  const loaded = loadSave();
  S = loaded || (PRACTICE_GO317?freshPracticeProfile337():defaultState("Test Forge"));
  const migrated=ShadowreachForgeFlow.migrateLegacy(S);if(!migrated.ok)throw Error(migrated.reason);S=migrated.state;
  if(!loaded){S.migrations={...(S.migrations||{}),campaign800V322:true};if(!PRACTICE_GO317){S.level=30;S.floor=20;S.recordFloor=20;S.checkpoint=20;S.minerai=10000;S.gold=10000;S.forge.level=25;S.forge.autoForge=false;}}
  if(PRACTICE_GO317 && !Object.hasOwn(S,"practiceForgeAutoLegacy335")){
    // Preserve genuinely eligible pre-335 profiles. Once initialized, reaching
    // old hero level 10 is never consulted again.
    S.practiceForgeAutoLegacy335=!!loaded&&(S.forge.autoForge===true||Number(S.level)>=10);
  }
  resetForgeJournalGO214();
  applyDailyReset(S);
  applyOffline(S);
  if (S._offline) { offlineRecap = S._offline; delete S._offline; }
  S.power = computePower(S);
  refreshDerived();
  if(!saveNow())throw Error("lab journal initialization failed");
  startCampaign();

  setInterval(tick, 33);
  setInterval(flushRewards, 500);
  setInterval(checkTimerNotifications, 500); // fins d’éclosion et de recherche

  /* A player can leave the app open across midnight; keys must still refill
     without requiring a reload. Check once a minute and persist immediately. */
  setInterval(() => {
    if (applyRaidKeyReset(S)) {
      dirty = true;
      saveNow();
      scheduleRender();
    }
  }, 60000);

  // V545: autosave every 3 minutes when changes exist; critical actions and backgrounding still save immediately.
  setInterval(() => { if (dirty) saveNow(); }, 180000);
  // the Récolte automatique never stops just because the player is connected
  let harvestClock = Date.now();
  setInterval(() => {
    const now = Date.now();
    const dt = (now - harvestClock) / 1000;
    harvestClock = now;
    if (dt > 0 && harvestAdvance(S, dt) > 0) dirty = true;
    if (isHarvestOpen()) refreshHarvestModal();
  }, 1000);
  // Persistent Auto-Forge scheduler. It never stops because a wanted/rare item
  // was found; only the player switching AUTO off cancels it.
  if (S.forge.autoForge) scheduleAutoForge(0);
  let homeTimerSignature = "";
  setInterval(() => {
    if (route === "accueil") {
      const now = Date.now();
      const forgeSecond = S.forge.upgradeEnd > now ? Math.ceil((S.forge.upgradeEnd - now) / 1000) : 0;
      const forgeDone = S.forge.upgradeEnd > 0 && S.forge.upgradeEnd <= now ? S.forge.upgradeEnd : 0;
      const readyEggs = (S.eggs || []).filter((e) => eggIsHatching(e) && e.hatchEnd <= now).map((e)=>e.id).sort().join(",");
      const treeReady = S.tree.active && S.tree.activeEnd <= now ? String(S.tree.active) + ":" + S.tree.activeEnd : "";
      const signature = [forgeSecond, forgeDone, readyEggs, treeReady].join("|");
      if (signature !== homeTimerSignature) { homeTimerSignature = signature; scheduleRender(); }
      return;
    }
    homeTimerSignature = "";
    if (isTimerScreen()) scheduleRender();
  }, 1000); // live countdowns without rebuilding an idle Home
  window.addEventListener("beforeunload", saveNow);
  if(forgeLabOwnerGO215){
    window.addEventListener("pagehide",()=>{try{flushRewards();saveNow();}finally{cancelForgeWorkGO211();saveLoadGuardV430.blocked=true;forgeLabOwnerGO215.close();}});
    window.addEventListener("pageshow",e=>{if(e.persisted)location.reload();});
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { if(forgeLabOwnerGO215)flushRewards();saveNow(); }
    else checkForFreshBuild(false);
  });
  // Home-screen shortcuts / standalone WebViews can keep an old document alive
  // much longer than Safari. Probe GitHub Pages on boot and whenever the page
  // is restored from the back-forward cache, without touching localStorage.
  window.addEventListener("pageshow", () => checkForFreshBuild(false));
  setTimeout(() => checkForFreshBuild(true), 1200);

  if (S.harvest && S.harvest.secs > 120) showHarvestModal();
}
