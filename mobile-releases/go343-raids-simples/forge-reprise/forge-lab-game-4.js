function runeStockHTMLGO130(){
 const v=runeViewGO130(S),api=window.ShadowreachRuneEconomyGO129;
 if(!v)return '<span class="mute tiny">Stock à vérifier, aucune conversion effectuée.</span>';
 return api.RUNES.map(r=>'<span class="pill">'+esc(r.label)+' × '+fmt(v.runesGO129[r.id])+'</span>').join(" ");
}
function runeFinishButtonGO130(target){
 const q=rubyFinishQuoteGO151(S,rubyFinishTargetGO151(target),Date.now());
 return q?btn(ic("gem",12)+" Terminer · "+q.cost+" rubis",{small:true,cls:"purple",act:"runeFinishGO130",arg:target}):"";
}

/* =========================================================================
   SCREENS
   ========================================================================= */

/* ---------------- ACCUEIL ---------------- */
function recommendationDismissed(rec) {
  if (!rec) return true;
  const dismissed = S.recommendationDismissed || {};
  return String(dismissed[rec.kind] || "") === String(rec.token || "");
}
function bestEquipmentUpgradeForRecommendation() {
  const baseline = Number(S.power) || computePower(S);
  let best = null, bestGain = 0;
  (S.inventory || []).forEach((it) => {
    if (!it || !it.slot || !Object.prototype.hasOwnProperty.call(S.equipped || {}, it.slot)) return;
    const equipped = Object.assign({}, S.equipped, { [it.slot]: it });
    const trial = Object.assign({}, S, { equipped });
    const gain = Math.round(computePower(trial) - baseline);
    if (gain > bestGain) { best = it; bestGain = gain; }
  });
  return best ? { item: best, gain: bestGain } : null;
}
function contextualHomeRecommendation() {
  const now = Date.now();
  const upgDone = S.forge.upgradeEnd > 0 && S.forge.upgradeEnd <= now;
  if (upgDone) return { kind:"forge", token:String(S.forge.upgradeEnd), icon:"hammer",
    title:"Récupérer la Forge", sub:"L’amélioration est terminée.", cta:"RÉCUPÉRER", cls:"green", act:"forgeCollect" };

  const readyEggs = (S.eggs || []).filter((e) => eggIsHatching(e) && e.hatchEnd <= now);
  if (readyEggs.length) return { kind:"eggs", token:readyEggs.map((e)=>e.id).sort().join(","), icon:"egg",
    title:"Récupérer " + readyEggs.length + " œuf" + (readyEggs.length > 1 ? "s" : ""),
    sub:"Une éclosion terminée t’attend.", cta:"OUVRIR", cls:"green", act:"go", arg:"familiers" };

  if (S.tree && S.tree.active && S.tree.activeEnd > 0 && S.tree.activeEnd <= now) {
    return { kind:"tree", token:String(S.tree.active) + ":" + String(S.tree.activeEnd), icon:"tree",
      title:"Récupérer la recherche", sub:"Le bonus de l’Arbre est prêt.", cta:"OUVRIR", cls:"green", act:"go", arg:"arbre" };
  }

  const pendingBoss = Number(S.pendingBossFloor || 0);
  const bossBlocked = pendingBoss === S.floor + 1 && isBoss(pendingBoss) &&
    !(S.bossClears && S.bossClears[String(pendingBoss)]);
  if (bossBlocked) {
    const upgrade = bestEquipmentUpgradeForRecommendation();
    if (upgrade) return { kind:"boss", token:String(pendingBoss), icon:"swords",
      title:"Un meilleur équipement est disponible",
      sub:"Une pièce du sac augmente ta Puissance de " + fmt(upgrade.gain) + ".",
      cta:"ÉQUIPEMENT", cls:"blue", act:"go", arg:"equipement" };
    if (S.minerai >= forgeCost(S.forge.level)) return { kind:"boss", token:String(pendingBoss), icon:"hammer",
      title:"Renforce ton équipement", sub:"Le Boss " + pendingBoss + " bloque ta progression. La Forge peut améliorer ton build.",
      cta:"VOIR LA FORGE", cls:"blue", act:"focusForge" };
    return { kind:"boss", token:String(pendingBoss), icon:"shield",
      title:"Renforce ton héros", sub:"Le Boss " + pendingBoss + " bloque ta progression.",
      cta:"ÉQUIPEMENT", cls:"blue", act:"go", arg:"equipement" };
  }

  if (typeof window.__srV317RaidUnlocked === "function" ? window.__srV317RaidUnlocked(S) : heroFeatureUnlockedGO120(S,"raid")) {
    const raidKeys = RAID_IDS.reduce((n,id)=>n+Math.max(0,Number(S.raids[id] && S.raids[id].keys)||0),0);
    const totalKeys = raidKeys + Math.max(0,Number(S.universalKeys)||0);
    if (totalKeys > 0) return { kind:"raid", token:String(S.lastKeyReset || todayStr()), icon:"flame",
      title:totalKeys + " clé" + (totalKeys > 1 ? "s" : "") + " de Raid disponible" + (totalKeys > 1 ? "s" : ""),
      sub:"Une tentative peut accélérer ta progression, sans obligation.",
      cta:"VOIR LES RAIDS", cls:"red", act:"go", arg:"raid" };
  }
  return null;
}

// The visual clock follows the existing batch, including after a home redraw.
function forgeStrike238(batch){
 const elapsed=Math.max(0,FORGE_ANIM_MS-(batch.until-Date.now()));
 return '<div class="forgeAnim mt6 strike238" role="status" style="--elapsed:-'+elapsed+'ms">'+
 '<svg aria-hidden="true" viewBox="0 -30 300 106"><defs>'+
 '<linearGradient id="iron238" x2="0" y2="1"><stop stop-color="#f8f6dd"/><stop offset=".18" stop-color="#abb4cd"/><stop offset=".32" stop-color="#516180"/><stop offset="1" stop-color="#18243d"/></linearGradient>'+
 '<radialGradient id="fire238"><stop stop-color="#fff5a0"/><stop offset=".28" stop-color="#ff9526" stop-opacity=".85"/><stop offset="1" stop-color="#df3210" stop-opacity="0"/></radialGradient></defs>'+
 '<ellipse cx="145" cy="48" rx="145" ry="57" fill="url(#fire238)" opacity=".55"/>'+
 '<path fill="url(#iron238)" stroke="#141321" d="M75 46H205L192 51H181Q159 63 187 68V73H108V68Q134 66 119 54H100Z"/>'+
 '<rect x="113" y="40" width="57" height="6" rx="2" fill="#ffb02d" stroke="#fff4b1"/>'+
 '<g class="mallet238" stroke="#201622" stroke-width="2"><path fill="#9e5323" d="M140 25H222V34H140Z"/>'+
 '<path fill="url(#iron238)" d="M125 16H158L162 20V37L158 40H125L121 37V20Z"/>'+
 '<path fill="#e69f39" d="M136 15H147V41H136Z"/><path fill="#fff5aa" d="M141 21L147 28 141 35 135 28Z"/></g>'+
 '<g class="burst238"><ellipse cx="141" cy="41" rx="88" ry="40" fill="url(#fire238)"/>'+
 Array.from({length:15},(_,i)=>'<path d="M141 41l'+(i-7)*12+' -'+(9+(i*17)%30)+'" stroke="'+(i%2?'#fff39b':'#ffa83a')+'" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 160" pathLength="100"/>').join('')+
 '</g></svg><b>Forge en cours · ×'+batch.n+'</b><i></i></div>';
}
function scrAccueil() {
  const pendingBoss = Number(S.pendingBossFloor || 0);
  const canRetryBoss = pendingBoss === S.floor + 1 && isBoss(pendingBoss) && !(S.bossClears && S.bossClears[String(pendingBoss)]);
  const atMax = S.forge.level >= RULES.FORGE_MAX;
  const upgCost = forgeUpgCostFor(S);
  const upgTime = forgeUpgTimeFor(S);
  const upgrading = S.forge.upgradeEnd > Date.now();
  const upgRemain = upgrading ? (S.forge.upgradeEnd - Date.now()) / 1000 : 0;
  const upgDone = S.forge.upgradeEnd > 0 && !upgrading;

  // Une recommandation n'existe que lorsqu'un événement utile le justifie.
  // Aucun objectif général n'est poussé en permanence.
  /* V459: only a tutorial that actually belongs on Home suppresses Home recommendations.
     Unseen Familiars/Skills/Raid/etc. wait for entry into their own system. */
  const tutorialPending = typeof pendingTutorialStepForRoute === "function"
    ? !!pendingTutorialStepForRoute("accueil")
    : (typeof pendingTutorialStep === "function" && !!pendingTutorialStep());
  const recommended = tutorialPending ? null : contextualHomeRecommendation();
  const showRecommendation = recommended && !recommendationDismissed(recommended);
  const recommendedCard = showRecommendation ?
    '<div class="pad recommendedWrap"><div class="card recommendedActionCard">' +
    '<button class="recommendedClose iconBtn" data-act="dismissRecommendation" data-arg="' + esc(recommended.kind) +
      '" data-arg2="' + esc(recommended.token) + '" aria-label="Fermer la recommandation" title="Fermer">×</button>' +
    '<div class="recommendedKicker">' + ic("bolt", 11) + ' CONSEIL PONCTUEL</div>' +
    '<div class="between gap8 mt4"><div class="flex1"><div class="bb recommendedTitle">' +
    esc(recommended.title) + '</div><div class="mute tiny mt3">' + esc(recommended.sub) + '</div></div>' +
    btn(ic(recommended.icon, 14) + ' ' + recommended.cta, { cls: recommended.cls, small: true, act: recommended.act,
      arg: recommended.arg, primary: true, style: "width:auto;min-width:104px;flex:0 0 auto" }) +
    '</div></div></div>' : "";

  const pet = S.pets.find((p) => p.id === S.activePetId);
  // Keep AUTO's visual phase continuous even though the home screen re-renders.
  // Negative delays resume the CSS animations at the real elapsed phase instead
  // of visibly restarting them after every game render.
  const forgeNow = Date.now();
  const forgeSweepDelay = -(forgeNow % 1500);
  const forgeHammerDelay = -(forgeNow % 480);

  // skill bar
  let sb = skillSlotsHTML();
  sb += '<div class="petMini" data-act="go" data-arg="familiers"><img src="' + petArt(pet) + '">' +
    '<div class="flex1"><div class="mute tiny b">FAMILIER</div><div class="bb" style="font-size:11.5px;color:' +
    (pet ? RARITY[pet.rarity].c : C.textMute) + '">' + (pet ? RARITY[pet.rarity].label : "Aucun") + "</div>" +
    (pet ? '<div class="tiny b" style="color:' + petElement(pet).c + '">' + esc(petFullName(pet)) + "</div>" : "") +
    "</div>" +
    ic("chevron", 11) + "</div>";

  // V503 · Forge upgrade controls must stay readable and tappable on mobile.
  const goldOk = S.gold >= upgCost;
  const forgeSpeedPct = Math.max(0, treeSum(S, "forgeTime"));
  const forgeAccelPct = Math.max(0, treeSum(S, "accel"));
  const forgeAccels = runeFinishButtonGO130("forge");

  let upg;
  if (atMax) {
    upg = '<div class="mute tiny center mt4"><b class="gt">Forge au niveau maximum</b></div>';
  } else if (upgrading) {
    upg = '<div class="card lit mt4" style="padding:7px 8px;position:relative;z-index:3;overflow:visible">' +
      '<div class="row gap8"><div class="flex1">' +
        '<div class="b" style="font-size:9px;color:var(--goldLit)">AMÉLIORATION → NIV.' + (S.forge.level + 1) + "</div>" +
        '<div class="mt4">' + bar(100 - (upgRemain / Math.max(1, upgTime)) * 100, C.gold, 5) + "</div></div>" +
      '<b class="row gap3" style="color:var(--goldLit);font-size:11px;flex:0 0 auto">' + ic("clock", 11) + fmtTime(upgRemain) + "</b></div>" +
      '<div class="between gap6 mt5" style="align-items:center;flex-wrap:wrap">' +
        '<span class="pill" style="color:#F6CF68;border-color:#8A6522;min-height:26px">' + ic("haste", 10) + 'Vitesse Forge +' + fmt(forgeSpeedPct) + '%</span>' +
        '<span class="mute tiny">Efficacité des runes ' + (forgeAccelPct ? '+' + fmt(forgeAccelPct) + '% efficacité' : 'efficacité normale') + '</span></div>' +
      '<div class="tiny b mt6" style="color:#8FEFF4;letter-spacing:.35px">RUNES · TERMINER L’AMÉLIORATION</div>' +
      '<div class="row gap6 mt4 forgeAccelRowV503" style="display:flex;flex-wrap:wrap;overflow:visible;position:relative;z-index:4;pointer-events:auto">' +
        (forgeAccels || '<span class="mute tiny">Aucune rune disponible</span>') + "</div></div>";
  } else if (upgDone) {
    upg = '<div class="mt6">' + btn(ic("check", 13) + "Récupérer Niv." + (S.forge.level + 1), { cls: "green", small: true, act: "forgeCollect" }) + "</div>";
  } else {
    const goldPct = Math.min(100, (S.gold / Math.max(1, upgCost)) * 100);
    const condBar = (okFlag, label, val, pct, col) =>
      '<div class="fgCond"><div class="lbl"><span class="mute">' + label + "</span>" +
      '<span style="color:' + (okFlag ? "var(--greenLit)" : "var(--textMute)") + '">' + val + "</span></div>" +
      bar(pct, okFlag ? C.green : col, 4) + "</div>";
    upg = '<div class="fgRow mt6">' +
        condBar(goldOk, "Or", fmt(S.gold) + "/" + fmt(upgCost), goldPct, C.gold) +
        btn('<span class="col" style="align-items:center;line-height:1.1">' +
          '<span class="row gap3">' + ic("hammer", 12) + "Niv." + (S.forge.level + 1) + "</span>" +
          '<span style="font-size:8.5px;opacity:.8">' + (upgTime <= 0 ? "INSTANT" : fmtTime(upgTime)) + "</span></span>",
          { small: true, cls: goldOk ? "green" : "", act: "forgeUpgradeAsk",
            style: "width:auto;padding:4px 9px;flex:0 0 auto" }) +
      "</div>";
  }
  const fCost = forgeCost(S.forge.level);
  // Navigation regroupée : Forge reste visible sur l'écran Combat; les systèmes
  // secondaires sont réunis dans des hubs cohérents au lieu de multiplier les fenêtres.
  const navBtns = [
    { label: "Équipement", icon: "swords", color: "#5A7099", go: "equipement", badge: S.inventory.length > 0 },
    { label: "Développement", icon: "tree", color: "#2F8A45", go: "developpement",
      badge: !S.tree.active && TREE_NODES.some((n) => treeCanBuy(S, n)) },
    { label: "Défis", icon: "flame", color: "#C22127", go: "defis",
      badge: RAID_IDS.some((r) => S.raids[r].keys > 0) || nextMegaBossFloor(S) !== null },
  ];
  // CAMPAIGN_WORLD_NAV_V37
  // ARENA_EQUIPMENT_REMOVED_V45: l'accès Équipement reste disponible hors du décor de l'arène.
  // Les systèmes secondaires restent accessibles sans ajouter de système retiré
  // dans la navigation principale de campagne.
  const raidDirect363=window.__srPracticeRequested317&&(
    typeof window.__srV317RaidUnlocked==="function"?window.__srV317RaidUnlocked(S):heroFeatureUnlockedGO120(S,"raid"));
  const sysBtns = [
    ...(raidDirect363?[navBtns[2]]:[]),
    { label: LAB_CUTOVER_GO222 ? "Guerre de clan" : "Clan", icon: "banner", color: "#B0862C", go: "clan", lock: !heroFeatureUnlockedGO120(S,"clan") ? 10 : 0 },
    { label: "Boutique", icon: "shop", color: "#3B7FC4", go: "boutique" },
    { label: "Ascension", icon: "star", color: "#6B3AC4", go: "ascension", badge: heroAscensionReadyGO121(S) },
    { label: "Événement", icon: "gift", color: "#C22127", go: "evenement", badge: (typeof eventDone === "function" && typeof EVENT_MISSIONS !== "undefined" && EVENT_MISSIONS.some((m) => eventDone(m.id) && !S.eventClaims[m.id])) },
    { label: "Classement", icon: "trophy", color: "#5A7099", go: "classement" },
  ];
  const tile = (b) => {
    const art = ASSETS["nav_" + b.go];
    // a locked tile keeps its artwork, drained of colour, so it stays recognisable
    const inner = art
      ? '<div class="navInner art' + (b.lock ? " lk" : "") + '"><img src="' + art + '" alt="">' +
          (b.lock ? '<div class="lkIco">' + ic("lock", 22) + "</div>" : "") +
          (b.badge && !b.lock ? '<div class="dot"></div>' : "") + "</div>"
      : '<div class="navInner" style="background:linear-gradient(' + shade(b.color, 14) + "," + shade(b.color, -32) + ')">' +
          (b.lock ? ic("lock", 22) : ic(b.icon, 27)) +
          (b.badge && !b.lock ? '<div class="dot"></div>' : "") + "</div>";
    return '<div class="navBtn" data-act="' + (b.lock ? "locked" : "go") + '" data-arg="' + (b.lock || b.go) + '">' +
      inner + '<div class="navLbl">' + (b.lock ? "Étage " + b.lock : b.label) + "</div></div>";
  };

  const worldAction = (b, pos) => {
    const art = ASSETS["nav_" + b.go];
    const icoHtml = art
      ? '<img src="' + art + '" alt="" draggable="false">'
      : '<span class="worldActionIco">' + ic(b.icon, 18) + '</span>';
    const lock = b.lock ? ' data-act="locked" data-arg="' + b.lock + '"' : ' data-act="go" data-arg="' + b.go + '"';
    return '<button class="worldAction ' + pos + (b.lock ? ' locked' : '') + '"' + lock +
      ' aria-label="' + esc(b.label) + '">' + icoHtml +
      '<span>' + (b.lock ? 'Étage ' + b.lock : esc(b.label)) + '</span>' +
      (b.firstRaid367 ? '<span class="firstRaid367" aria-hidden="true">Premier raid ›</span>' : b.badge && !b.lock ? '<i class="worldDot"></i>' : '') + '</button>';
  };
  const firstRaid367=raidDirect363&&S.raids.minerai.level===1&&raidCampaignReady(S,1)&&
    ((S.raids.minerai.keys||0)>0||(S.universalKeys||0)>0);
  const worldPrimary = [navBtns[1],raidDirect363?{
    label:"Raids",icon:"key",color:"#476b48",go:"raid",firstRaid367,
    badge:RAID_IDS.some(id=>S.raids[id].keys>0&&raidCampaignReady(S,S.raids[id].level))
  }:navBtns[2]];

  const wtHome = WEAPON_TYPES[D.weapon] || WEAPON_TYPES.epee;
  const wArt = equippedWeaponIconGO143(S,D.weapon);
  const wRar = S.equipped.arme ? RARITY[S.equipped.arme.rarity] : null;
  const wCol = wRar ? wRar.c : "#d6dae4";

  /* V461 · Dense starter pacing stays inside the arena layer, so it never
     steals vertical space from combat/skills/Forge on short phones. */
  const starterApi = window.__srStarterPacingV462 || window.__srStarterPacingV461;
  const starterStep = starterApi && typeof starterApi.nextStep === "function" ? starterApi.nextStep(S) : null;
  const starterPct = starterStep ? Math.max(0, Math.min(100,
    Math.round((Number(starterStep.now) || 0) / Math.max(1, Number(starterStep.max) || 1) * 100))) : 0;
  const starterAct = starterStep
    ? (starterStep.go && starterStep.go !== "accueil" ? "go" : (starterStep.id === "forge" && starterStep.ready ? "focusForge" : ""))
    : "";
  const starterCard = starterStep
    ? '<div class="srStarterRoadmapV461' + (starterStep.ready ? ' ready' : '') + '"' +
        (starterAct ? ' data-act="' + starterAct + '"' : '') +
        (starterAct === "go" ? ' data-arg="' + esc(starterStep.go) + '"' : '') + '>' +
        '<div class="srStarterKickerV461">' + ic(starterStep.ready ? "sparkle" : "target", 10) +
          ' DÉBUT RAPIDE <span>' + starterPct + '%</span></div>' +
        '<b>' + esc(starterStep.title) + '</b>' +
        '<small>' + esc(starterStep.note) + '</small>' +
        '<div class="srStarterBarV461"><i style="width:' + starterPct + '%"></i></div>' +
        (starterAct ? '<em>' + (starterStep.ready ? 'OUVRIR' : 'VOIR') + ' ›</em>' : '') +
      '</div>'
    : "";
  return recommendedCard + '<div class="campaignWorld">' +
      '<div id="arenaSlot"></div>' +
      starterCard +
      '<div class="worldNavLayer">' +
        worldAction(worldPrimary[0], "worldDev") +
        worldAction(worldPrimary[1], raidDirect363?"worldDefis worldRaid363":"worldDefis") +
        '<details class="worldMenu"><summary>' + ic("menu", 14) + '<span>Menu</span>' +
          (sysBtns.some((b)=>b.badge && !b.lock) ? '<i class="worldDot"></i>' : '') +
        '</summary><div class="worldMenuPanel">' + sysBtns.map(tile).join("") + '</div></details>' +
      '</div>' +
    '</div>' +
    '<div id="skillbar">' +
      '<div class="slot srWeaponSlotV392" data-act="go" data-arg="equipement" title="' + esc(wtHome.name) +
        '" style="border-color:' + wCol + '66">' +
        (wArt ? '<img src="' + wArt + '" style="width:26px;height:26px;object-fit:contain;' +
                "filter:drop-shadow(0 0 5px " + wCol + '99)">' : ic("sword", 22)) +
        '<i class="catBar" style="background:' + wCol + '"></i>' +
      "</div>" + sb + "</div>" +
    '<div id="fxbar"></div>' +
    '<div class="pad mt4"><div class="card frame homeForge" id="homeForge">' +
      '<div class="fgRow">' +
        '<div class="imini" style="width:21px;height:21px;border-color:var(--goldDim);flex:0 0 auto">' + ic("hammer", 12) + "</div>" +
        '<span class="bb gt" style="font-size:11px;letter-spacing:.6px;flex:0 0 auto">FORGE NIV.' + S.forge.level + "</span>" +
        '<div class="iBtn" data-act="rarityInfo" title="Raretés">i</div>' +
        starRow("forge", "var(--goldLit)") +
        '<div class="flex1"></div>' +
        '<div class="row gap3 b" style="color:var(--blueLit);font-size:11px;flex:0 0 auto">' + ic("minerai", 12) + fmt(S.minerai) + "</div>" +
      "</div>" +
      ascendCta("forge") +
      ((forgeAnimActive() || S.forge.autoForge)
        ? (S.forge.autoForge
          ? '<div class="forgeAnim autoLoop compactAuto mt6" style="--forgeSweepDelay:' + forgeSweepDelay + 'ms;--forgeHammerDelay:' + forgeHammerDelay + 'ms"><div class="forgeAnimBar"></div>' +
            '<div class="forgeAutoIcon auto238">'+ic("hammer",18)+'</div><div class="forgeAutoText"><span class="b small">Auto-Forge active</span><span class="tiny mute">Forge en continu · inventaire mis à jour automatiquement</span></div>' +
            '<div class="tgl on" data-act="autoForge" style="position:relative;z-index:2;pointer-events:auto"><span>AUTO</span><i></i></div></div>'
          : forgeStrike238(forgeAnim))
        :
      '<div class="row gap6 mt6">' +
        btn('<span class="row gap6">' + ic("hammer", 14) + "Forger</span>" +
            '<span class="row gap4">' + ic("minerai", 12) + fmt(fCost) + "</span>",
          { cls: "blue", small: true, act: "forge", arg: 1, dis: S.minerai < fCost,
            style: "justify-content:space-between" }) +
        // a batch stops early when the Minerai runs out, so the total is marked
        // when you cannot cover the whole lot rather than promising all of it
        (forgeBatch(S) > 1 ? btn('<span class="col" style="align-items:center;line-height:1.1">' +
            "<span>x" + forgeBatch(S) + "</span>" +
            '<span class="row gap2" style="font-size:9px;opacity:' +
              (S.minerai >= fCost * forgeBatch(S) ? ".8" : ".95;color:#FFC7A0") + '">' +
              ic("minerai", 9) + fmt(fCost * forgeBatch(S)) + "</span></span>",
          { cls: "blue", small: true, act: "forge", arg: forgeBatch(S),
            dis: S.minerai < fCost, style: "max-width:76px" }) : "") +
        '<div class="tgl ' + (S.forge.autoForge ? "on" : "off") + '" data-act="autoForge">' +
          "<span>AUTO</span><i></i></div>" +
      "</div>") +
      // section 14: what the filter is doing, and a way in
      '<div class="fgFilter mt6" data-act="forgeFilter">' +
        ic("trash", 12) +
        '<span class="flex1 tiny b">' +
          (!S.forge.filter || !forgeDiscarded(S).length
            ? "Filtre · tout comparer"
            : "Filtre · " + forgeDiscarded(S).map((r) => RARITY[r].label).join(", ") +
              " → vente en or") + "</span>" +
        '<span class="pill" style="color:' + (S.forge.filter ? "var(--purpleLit)" : "var(--dim)") +
          ";border-color:" + (S.forge.filter ? "var(--purple)" : "var(--line)") + '">' +
          (S.forge.filter ? "ACTIF" : "INACTIF") + "</span>" +
      "</div>" +
      upg +
      "<a class=\"srArmoryGalleryLink\" href=\"armurerie.html\" target=\"_blank\" rel=\"noopener\" style=\"display:flex;align-items:center;justify-content:center;min-height:44px;flex:0 0 auto;margin:6px 0;color:#ffe0a1;border:1px solid #a68b55;border-radius:8px;text-decoration:none;font:600 12px system-ui\">Armurerie · 10 haches</a>" +
    "</div></div>" +
    '<div class="homeCompactEnd"></div>';
}

/* ---------------- PERSONNAGE ---------------- */
const STAT_META = [
  { key: "sante",   label: "Santé",              icon: "heart",  color: "#E5484D", desc: "+1% PV + 2 PV / point" },
  { key: "degats",  label: "Dégâts",             icon: "flame",  color: "#FF7A3D", desc: "+1% dégâts + 0,25 / point" },
  { key: "critred", label: "Réduc. Dégâts Crit.",icon: "shield", color: "#4A90D9", desc: "-0,40% dégâts crit. reçus / point" },
];
/* The four skill slots, shared by the home screen and by any screen that shows
   the arena. updateCombatHud() drives the cooldown rings off whatever
   #skillbar is in the DOM, so a raid gets live cooldowns for free. */
/* How many slots the player has actually earned. The fifth was advertised on a
   locked tile but nothing ever granted it -- reaching level 100 now does. */
function skillSlotCount(s) {
  return window.__srPracticeRequested317?practiceSkillCapacity333(s):RULES.SKILL_SLOTS_BASE;
}
/* Manual cast: same effect path as the automatic one, refused when the skill is
   on cooldown or there is nothing to hit. Returns why it failed so the UI can
   say something useful rather than going quiet. */
function castSkill(sid) {
  const c = combat;
  if (!c || c.status !== "fight") return "pas de combat";
  if (!sid || !S.skills[sid]) return "aucune compétence";
  if(window.__srPracticeRequested317&&!activeSkillEntries333(S).includes(sid))return "compétence non équipée";
  const def = SKILL_BY_ID[sid];
  if (!def) return "aucune compétence";
  if (skillsFizzle(c)) return "le regard annule tout sort";
  if (skillSealed(c, sid)) return "compétence scellée";
  if ((c.skillCds[sid] || 0) > 0.05) return "en recharge";
  const dv = D;
  const target = c.enemies.filter((e) => e.alive).sort((a, b) => a.x - b.x)[0];
  if (!target) return "aucune cible";
  const now = Date.now();
  c.skillCds[sid] = def.cd * (1 - (dv.skillCdCut || 0) / 100);
  c.skillCdMax[sid] = c.skillCds[sid];
  const fxKind = def.fx || "impact";
  c.skillFxs.push({ id: def.id, color: def.color, fx: fxKind, life: vfxDur(fxKind), max: vfxDur(fxKind) });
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
    c.burn = 0;
    c.floats.push({ id: rid(), x: c.heroX, val: amt, crit: false, color: "#84E891", born: now, heal: true });
  }
  if (def.eff) applyHeroEffect(c, def.cat === "DEBUFF" ? "debuffs" : "buffs", skillEff(def, S.skills[sid].level), now);
  return null;
}
function skillSlotsHTML() {
  let sb = "";
  const open = skillSlotCount(S);
  for (let i = 0; i < open; i++) {
    const sid = S.skillSlots[i];
    const def = sid ? SKILL_DEFS.find((x) => x.id === sid) : null;
    const cat = def ? SKILL_CATS[def.cat] : null;
    const sealed = def && skillSealed(combat, def.id);
    const skillColor = def ? (cat ? cat.c : def.color) : "#5E7895";
    sb += '<div class="slot ' + (def ? "srSkillRefV392" : "srSkillEmptyV392") + (sealed ? " sealed" : "") + '" data-act="' + (def ? "castSkill" : "go") +
      '" data-arg="' + (def ? def.id : "competences") + '"' +
      (def ? ' data-skill="' + def.id + '" style="--srSkillColor:' + skillColor + ';--srSkillLight:' + shade(def.color, 36) + ';--srSkillDark:' + shade(def.color, -42) + '"' : "") + ">" + (def
      ? '<div class="srSkillCardV392">' +
          '<div class="skfx">' + ic(def.icon, 30) + "</div>" +
          '<div class="cdTxt srSkillCooldownV392"></div>' +
          '<div class="fxBub srSkillEffectV392" style="display:none;color:' + skillColor + '"></div>' +
          '<span class="lv srSkillLevelV392">' + (S.skills[sid] ? S.skills[sid].level : 1) + "</span>" +
        "</div>"
      : '<div class="srSkillEmptyCardV392">' + ic("plus", 18) + "</div>") + "</div>";
  }
  sb += '<div class="autoSk srAutoRefV392 ' + (S.autoSkills ? "on" : "off") + '" data-act="autoSkills" ' +
    'title="' + (S.autoSkills ? "Compétences automatiques" : "Compétences manuelles") + '">' +
    '<span class="srAutoBoltV392">' + ic("bolt", 14) + '</span><span>AUTO</span><i></i></div>';
  return sb;
}
/* compact combat strip: what you are fighting with, plus the skill cooldowns */
function combatBarHTML() {
  const wt = WEAPON_TYPES[D.weapon] || WEAPON_TYPES.epee;
  const art = equippedWeaponIconGO143(S,D.weapon);
  const rar = S.equipped.arme ? RARITY[S.equipped.arme.rarity] : null;
  const col = rar ? rar.c : "#d6dae4";
  return '<div id="skillbar">' +
    '<div class="slot srWeaponSlotV392" data-act="go" data-arg="equipement" style="border-color:' + col + '66">' +
      (art ? '<img src="' + art + '" style="width:26px;height:26px;object-fit:contain;' +
             "filter:drop-shadow(0 0 5px " + col + '99)">' : ic("sword", 22)) +
      '<i class="catBar" style="background:' + col + '"></i>' +
    "</div>" + skillSlotsHTML() + "</div>" +
    '<div id="fxbar"></div>';
}

/* Ancien écran Personnage supprimé : les routes Personnage/Inventaire utilisent désormais l’écran Équipement unifié. */

/* ---------------- ÉQUIPEMENT / INVENTAIRE ---------------- */

/* Bulk recycle. S.inventory only ever holds UNEQUIPPED gear -- equipItem moves
   the item into S.equipped and pushes the replaced one back -- so this can
   never eat what the hero is wearing. It still confirms first: it is the only
   irreversible action in the game that can touch dozens of items at once. */
// GO210: historical entry points deliberately cannot mutate or pay a retired bag.
function recycleValue(it) { return 0; }
function recycleBatch(rarity) { return {n:0,gold:0}; }
function showRecyclePicker() { return false; }
function askRecycleBatch() { return false; }
/* ---------------- INVENTAIRE ---------------- */
let invFilter = "ALL";
/* GO190: display rarity is independent from the destructive recycle rarity picker. */
let equipRarityFilterGO190="ALL";
function visibleInventoryGO190(items,slot,rarity){
 return items.filter(it=>(slot==="ALL"||it.slot===slot)&&(rarity==="ALL"||it.rarity===rarity));
}
function validInventoryRarityGO190(value,order){return value==="ALL"||order.includes(value);}
function showInventoryRarityGO190(){
 const counts=Object.create(null);
 visibleInventoryGO190(S.inventory,invFilter,"ALL").forEach(it=>{counts[it.rarity]=(counts[it.rarity]||0)+1;});
 const rows=["ALL"].concat(EQUIP_RARITY_ORDER).map(r=>btn((r==="ALL"?"Toutes les raretés":RARITY[r].label)+" ("+fmt(r==="ALL"?Object.values(counts).reduce((a,b)=>a+b,0):counts[r]||0)+")",{small:true,cls:equipRarityFilterGO190===r?"blue":"ghost",act:"setInventoryRarityGO190",arg:r,style:"width:100%;margin-bottom:5px;min-height:44px"})).join("");
 openModal('<div class="notice mt6">Filtre d’affichage uniquement. Le recyclage par catégorie reste indépendant.</div>'+rows+btn("Fermer",{small:true,cls:"ghost",act:"closeModal"}),"Filtrer les équipements");
}

let equipInventorySort = "rarity";
let equipPreviewSet = {};
let skillFilter = "ALL";
let recycleRarity = "COMMUN";
let recycleSelectMode = false;
let recycleSelectedIds = new Set();
let recycleSlots = new Set();
/* GO191: a manual selection can never include hidden or removed inventory items. */
function visibleRecycleSelectionGO191(items,slot,rarity,ids){
 return visibleInventoryGO190(items,slot,rarity).filter(it=>ids.has(it.id));
}
function selectedRecycleItems() {
 return visibleRecycleSelectionGO191(S.inventory,invFilter,typeof route!=="undefined"&&route==="equipement"?equipRarityFilterGO190:"ALL",recycleSelectedIds);
}
function recycleItemsByIds(ids) { return {n:0,gold:0}; }
function showRecycleSlotsPicker() { return false; }
function askRecycleIds(ids,title) { return false; }
/* GO189: rank each rarity once per inventory render, preserving order and selection. */
function sortInventoryGO189(list,mode,rank,legacyPower=false){
 const ranks=new Map();
 function rarity(it){if(!ranks.has(it.rarity))ranks.set(it.rarity,rank(it.rarity));return ranks.get(it.rarity);}
 const byRarity=(a,b)=>rarity(b)-rarity(a);
 const byPower=legacyPower?(a,b)=>b.power-a.power:(a,b)=>(Number(b.power)||0)-(Number(a.power)||0);
 return list.slice().sort(mode==="power"?(a,b)=>byPower(a,b)||byRarity(a,b):(a,b)=>byRarity(a,b)||byPower(a,b));
}
function scrInventaire() { return scrEquipement(); }

/* ---------------- ÉQUIPEMENT UNIFIÉ ---------------- */
function scrHerosStats() {
  const allocatedStatPoints = heroAllocatedStatPoints(S);
  const availableStatPoints = Math.max(0, Math.floor(Number(S.statPoints) || 0));
  const totalLevelStatPoints = heroLevelStatPoints(S);
  const statPowerBonusPct = heroStatPowerBonusPct(S);
  return topbar("Héros", '<span class="pill" style="color:var(--greenLit);border-color:#3FB950">' +
      ic("chart", 11) + fmt(S.statPoints || 0) + " point" + ((S.statPoints || 0) > 1 ? "s" : "") + "</span>") +
    '<div class="pad mt8">' +
      '<div class="notice" style="border-color:#3FB95066"><div class="between"><div><div class="b small" style="color:var(--greenLit)">Points historiques conservés</div>' +
        '<div class="mute tiny mt2">Chaque point déjà acquis, <b>disponible ou dépensé</b>, donne <b style="color:var(--greenLit)">+5 % de Puissance globale</b>.</div></div>' +
        '<div class="right"><div class="bb" style="color:var(--greenLit);font-size:18px">+' + fmt(statPowerBonusPct) + '%</div>' +
        '<div class="mute tiny">' + fmt(totalLevelStatPoints) + ' points au total · ' + fmt(availableStatPoints) + ' dispo · ' + fmt(allocatedStatPoints) + ' investis</div></div></div></div>' +
      '<div class="sect" style="margin:12px 0 8px">Réserve historique de points</div>' +
      '<div class="duo">' + STAT_META.map((m) =>
        '<div class="card" style="padding:9px 9px"><div class="between"><div class="b small" style="color:' + m.color + '">' +
          m.label + '</div><b>' + S.stats[m.key] + '</b></div><div class="mute tiny mt3">' + m.desc + ' · +5% Puissance</div><div class="row gap4 mt8">' +
          btn("+1", { small:true, act:"alloc", arg:m.key, arg2:1, dis:S.statPoints<1 }) +
          btn("+5", { small:true, act:"alloc", arg:m.key, arg2:5, dis:S.statPoints<5 }) +
          btn("Max", { small:true, act:"alloc", arg:m.key, arg2:"max", dis:S.statPoints<1 }) +
        '</div></div>').join('') + '</div>' +
      '<div class="mute tiny center mt10">' + fmt(S.statPoints || 0) + ' point' + ((S.statPoints || 0) > 1 ? 's' : '') + ' disponible' + ((S.statPoints || 0) > 1 ? 's' : '') + '.</div>' +
    '<div style="height:8px"></div></div>';
}

function equipCompareScores(d) {
    const chance = (n) => Math.max(0, Number(n) || 0) / 100;
    const expectedCrit = 1 + chance(d.critChance) * Math.max(0, (Number(d.critMult) || 1) - 1);
    const expectedDouble = 1 + chance(d.doubleAtk);
    const styleBonus = 1 + chance((WEAPON_TYPES[d.weapon] || WEAPON_TYPES.epee).attackType === "MELEE" ? d.meleeDmg : d.rangedDmg);
    const offense = Math.max(0, Number(d.damage) || 0) * Math.max(.01, Number(d.attackSpeed) || 1) * expectedCrit * expectedDouble * styleBonus;
    const keep = (n, scale = 1) => Math.max(.05, 1 - Math.min(.95, chance(n) * scale));
    const sustain = 1 + chance(d.regen) + chance(d.lifesteal) / 2;
    const survival = Math.max(0, Number(d.maxHP) || 0) * sustain / (keep(d.defenseReduction) * keep(d.dmgRed) * keep(d.blockChance, .5));
    return { offense: Math.round(offense), survival: Math.round(survival) };
}

/* GO114: suggest an equipment set in the existing reversible preview.
   Bounded greedy search, not a global optimum. Never equips or spends. */
function suggestEquipmentBuild(state, slots, mode, derive, scoreFn) {
  if (!["offense","survival","power"].includes(mode)) return null;
  const equipped = Object.assign({}, state.equipped), selected = {};
  const rank = d => mode === "power" ? Number(d._power) : Number(scoreFn(d)[mode]);
  const evaluate = eq => {
    try { const n=rank(derive(Object.assign({},state,{equipped:eq}))); return Number.isFinite(n)?n:-Infinity; }
    catch (_) { return -Infinity; }
  };
  let best=evaluate(equipped);
  if (!Number.isFinite(best)) return null;
  // Limit work on large inventories; compare both primary stats and item power.
  const groups = new Map(slots.map(slot=>[slot,[]]));
  for (const it of state.inventory||[]) if (it&&typeof it.id==="string"&&groups.has(it.slot)) groups.get(it.slot).push(it);
  for (const slot of slots) {
    const group=groups.get(slot), pool=new Map();
    for (const metric of ["power","damage","hp"]) {
      group.slice().sort((a,b)=>(Number(b[metric])||0)-(Number(a[metric])||0)).slice(0,12).forEach(it=>pool.set(it.id,it));
    }
    let choice=null;
    for (const it of pool.values()) {
      if (equipped[slot]&&equipped[slot].id===it.id) continue;
      const n=evaluate(Object.assign({},equipped,{[slot]:it}));
      if (n>best) { best=n; choice=it; }
    }
    if(choice){equipped[slot]=choice;selected[slot]=choice.id;}
  }
  return selected;
}
function equipmentBuildPlannerHTML() {
  const available=!recycleSelectMode&&S.inventory.length>0;
  return '<section class="card frame mt8" style="padding:9px" aria-label="Atelier de builds">'+
    '<div class="b small" style="color:var(--goldLit)">ATELIER DE BUILDS</div>'+
    '<p class="mute tiny">Choisis un objectif. Une combinaison de pièces du sac sera proposée dans le mode test, sans rien équiper.</p>'+
    '<div class="row gap4" style="flex-wrap:wrap">'+
    btn("Offensif",{small:true,cls:"blue",act:"suggestEquipmentBuild",arg:"offense",dis:!available})+
    btn("Survie",{small:true,cls:"blue",act:"suggestEquipmentBuild",arg:"survival",dis:!available})+
    btn("Puissance",{small:true,cls:"blue",act:"suggestEquipmentBuild",arg:"power",dis:!available})+
    '</div><div class="mute tiny mt4">Suggestion indicative parmi les meilleures pièces par statistiques de base. Le résultat optimal n’est pas garanti. Valide ou annule le test toi-même.</div></section>';
}

function scrEquipement(){
 const slots=SLOTS.map(slot=>{const it=S.equipped[slot],c=it&&RARITY[it.rarity]?RARITY[it.rarity].c:"var(--border)";
 return '<button class="eqSlot" data-act="itemDetail" data-arg="'+esc(it?it.id:"")+'" data-arg2="'+esc(slot)+'" style="border-color:'+c+';min-height:84px">'+slotIcon(slot,34,it)+'<span class="nm">'+esc(SLOT_LABEL[slot])+'</span><span class="st">'+(it?esc(RARITY[it.rarity].label):"Vide")+'</span></button>';}).join("");
 return topbar("Équipement",'<span class="pill">Porté</span>')+'<div class="pad mt8"><div class="card frame center"><div class="mute tiny">PUISSANCE GLOBALE</div><div class="bb gt" style="font-size:22px">'+fmt(S.power)+'</div>'+heroPortraitGO207(S.equipped)+'</div><div class="sect mt8">Équipements portés</div><div class="slotGrid">'+slots+'</div><div class="card frame mt8"><div class="kv"><span>Attaque</span><b>'+fmt(D.damage)+'</b></div><div class="kv"><span>Santé</span><b>'+fmt(D.maxHP)+'</b></div>'+(window.__srPracticeRequested317?'':'<div class="kv"><span>Défense</span><b>'+fmt(D.defense)+'</b></div>')+'<div class="kv"><span>Critique</span><b>'+D.critChance.toFixed(1)+' %</b></div></div><div class="mt10">'+btn("Retour à la Forge",{cls:"blue",act:"go",arg:"accueil"})+'</div></div>';
}

/* ---------------- COMPÉTENCES ---------------- */
/* Skill sheet: what it does in words, what it does in numbers right now, what
   the next level changes, and how far the duplicates have got. Same shape as
   the tree-node sheet so the two read alike. */
const SKILL_TYPE_LABEL = { MONO: "Cible unique", AOE: "Toute la vague", CHAINE: "Rebonds en chaîne",
  BUFF: "Bonus sur le héros", DEBUFF: "Malus sur la vague", HEAL: "Soin immédiat" };
function skillEffectLine(def, level) {
  const e = skillEff(def, level);
  if (def.mult > 0) {
    const d = computeDerived(S);
    const raw = (window.__srV284SkillDamage ? window.__srV284SkillDamage(def, level) : skillDamageMult(d.damage * skillMult(def), level)) * (1 + (d.skillDmgBonus || 0) / 100);
    const base=Math.floor(raw),campaign=openingSkillDamage340(base,def,S.floor);
    return fmt(campaign) + " dégâts" + (def.type === "MONO" ? "" : " à chaque ennemi")
      + (base!==campaign?" · campagne actuelle":"");
  }
  if (def.heal) return "+" + skillHeal(def, level).toFixed(1) + "% des PV max, immédiat";
  if (e) {
    const unit = e.stat === "regen" ? "%/s" : "%";
    const what = e.stat === "dmg" ? "dégâts du héros" : e.stat === "dmgRed" ? "dégâts subis en moins"
      : e.stat === "haste" ? "vitesse d'attaque" : e.stat === "vuln" ? "dégâts subis par les ennemis"
      : e.stat === "slow" ? "lenteur des ennemis" : e.stat === "poison" ? "dégâts de poison par seconde"
      : e.stat === "regen" ? "régénération" : e.stat;
    return "+" + e.value + unit + " " + what + " pendant " + e.dur + "s";
  }
  return "—";
}
/* GO196: read-only estimate based on the same cooldown formula as manual/automatic casting. */
function skillCooldownDisplayGO196(base,cut){
 if(!Number.isFinite(base)||base<0)return null;
 const reduction=Number.isFinite(cut)?Math.max(0,Math.min(80,cut)):0;
 return {base,seconds:base*(1-reduction/100),reduction};
}
function showSkillCard(id) {
  const def = SKILL_BY_ID[id];
  if (!def) return;
  const sk = S.skills[id];
  const rc = RARITY[def.rarity].c;
  const cat = SKILL_CATS[def.cat];
  const lv = sk ? sk.level : 0;
  const maxed = lv >= RULES.SKILL_MAX_LEVEL;
  const need = sk ? skillDupesNeeded(lv) : 0;
  const slotIdx = S.skillSlots.indexOf(id);
  const equipped = slotIdx >= 0;
  const openSlots = skillSlotCount(S);
  const freeSlot = S.skillSlots.slice(0, openSlots).indexOf(null);
  const cooldown=skillCooldownDisplayGO196(def.cd,D.skillCdCut);
  const fmtSkillPowerChange = (pv) => pv
    ? "Puissance " + fmt(pv.before) + " → " + fmt(pv.after) +
      " (" + (pv.delta > 0 ? "+" : "") + fmt(pv.delta) + ")"
    : "";

  let action, note = "";
  if (!sk) {
    action = btn(ic("lock", 13) + "Non possédée", { cls: "ghost", small: true, dis: true });
    note = "Invoque des compétences avec des Éclats. " + RARITY[def.rarity].label +
      " : " + (getRates("skill", S.skillMastery.level, S.ascension, starsOf(S, "skill"))[def.rarity] || 0).toFixed(1) +
      "% par invocation à ta Maîtrise actuelle.";
  } else if (equipped) {
    const pv = typeof skillEquipPowerPreview === "function" ? skillEquipPowerPreview(slotIdx, null) : null;
    action = btn(ic("cross", 13) + "Retirer de l'emplacement " + (slotIdx + 1),
      { cls: "dark", small: true, act: "unequipSkill", arg: id });
    note = pv ? "Retrait · " + fmtSkillPowerChange(pv) : "";
  } else if (freeSlot >= 0) {
    const pv = typeof skillEquipPowerPreview === "function" ? skillEquipPowerPreview(freeSlot, id) : null;
    action = btn(ic("check", 13) + "Équiper · emplacement " + (freeSlot + 1),
      { cls: "green", small: true, act: "autoEquipSkill", arg: id });
    note = pv ? "Équiper · " + fmtSkillPowerChange(pv) : "";
  } else {
    action = btn(ic("swords", 13) + "Remplacer une compétence", { cls: "blue", small: true, act: "skillSlot", arg: "0" });
    note = "Tous les emplacements sont occupés. La puissance après remplacement est affichée pour chaque choix.";
  }

  openModal(
    '<div class="row gap10" style="margin-bottom:9px">' +
      '<div class="imini" style="width:44px;height:44px;background:linear-gradient(180deg,' + shade(def.color, 20) + "," +
        shade(def.color, -40) + ');border-color:' + rc + ';box-shadow:0 0 12px ' + rc + '4d">' + ic(def.icon, 25) + "</div>" +
      '<div class="flex1"><div class="bb" style="font-size:14px;color:' + def.color + '">' + esc(def.name) + "</div>" +
      '<div class="row gap4 mt4" style="flex-wrap:wrap">' + rtag(def.rarity) +
        '<span class="pill" style="color:' + cat.c + ";border-color:" + cat.c + '99">' + cat.label + "</span>" +
        '<span class="pill">' + (SKILL_TYPE_LABEL[def.type] || def.type) + "</span>" +
        (sk ? '<span class="pill" style="color:' + (maxed ? "var(--greenLit)" : "var(--text)") + ";border-color:" +
          (maxed ? "#3FB950" : "#33486F") + '">Niv. ' + lv + " / " + RULES.SKILL_MAX_LEVEL + "</span>" : "") +
      "</div></div></div>" +

    '<div class="notice" style="border-left-color:' + def.color + '">' + esc(def.desc) + "</div>" +

    '<div class="card mt6" style="padding:8px 10px">' +
      '<div class="kv"><span class="dim">Effet actuel</span><b style="color:' + def.color + '">' +
        (sk ? skillEffectLine(def, lv) : "—") + "</b></div>" +
      (sk && !maxed ? '<div class="kv"><span class="dim">Au niveau ' + (lv + 1) + '</span><b style="color:var(--greenLit)">' +
        skillEffectLine(def, lv + 1) + "</b></div>" : "") +
      '<div class="kv"><span class="dim">Recharge de base</span><b class="row gap4">' + ic("clock", 12) + def.cd + "s</b></div>" +
      (cooldown&&cooldown.reduction>0?'<div class="kv"><span class="dim">Avec ton équipement (estimée)</span><b style="color:var(--greenLit)">'+cooldown.seconds.toFixed(1)+' s · −'+cooldown.reduction.toFixed(1)+'%</b></div>':'') +
      '<div class="kv"><span class="dim">Bonus de rareté</span><b style="color:' + rc + '">×' +
        skillRarityMul(def).toFixed(2) + "</b></div>" +
    "</div>" +

    (sk && !maxed
      ? '<div class="mt6"><div class="between tiny b" style="margin-bottom:3px">' +
          '<span class="mute">DOUBLONS POUR LE NIVEAU ' + (lv + 1) + "</span>" +
          '<span style="color:' + def.color + '">' + sk.count + " / " + need + "</span></div>" +
          meter((sk.count / need) * 100, def.color, "") + "</div>"
      : sk && maxed ? '<div class="mute tiny center mt6">Niveau maximum atteint.</div>' : "") +

    '<div class="mt8">' + action + "</div>" +
    (note ? '<div class="mute tiny mt6" style="line-height:1.45">' + note + "</div>" : "") +
    '<div class="mt6">' + btn("Fermer", { cls: "ghost", small: true, act: "closeModal" }) + "</div>",
    esc(def.name));
}
/* GO115: tactical loadouts use owned skills only, with distinct roles.
   Ranking is heuristic, not simulated DPS or a combat balance change. */
const SKILL_BUILD_GO115 = {
  boss:{title:"Chasseur de boss",note:"Dégâts ciblés et amplification.",roles:["single","boost","single","area","guard","heal"]},
  waves:{title:"Nettoyeur de vagues",note:"Zone, rebonds et amplification.",roles:["area","boost","area","single","guard","heal"]},
  endurance:{title:"Survie prolongée",note:"Soin, protection et dégâts réguliers.",roles:["heal","guard","single","heal","boost","area"]}
};
function skillBuildRoleGO115(def){
  const stat=def.eff&&def.eff.stat;
  if(def.heal||stat==="regen"||def.type==="HEAL")return "heal";
  if(["dmgRed","slow","shield","block"].includes(stat))return "guard";
  if(["dmg","haste","vuln"].includes(stat))return "boost";
  return ["AOE","CHAINE","MULTI"].includes(def.type)||def.cat==="AOE"?"area":"single";
}
function skillBuildPlanGO115(state,defs,count,mode,metrics){
  const config=SKILL_BUILD_GO115[mode];
  if(!config||!Number.isInteger(count)||count<1)return [];
  const pool=defs.filter(d=>d&&Object.prototype.hasOwnProperty.call(state.skills||{},d.id)&&state.skills[d.id]&&Number(state.skills[d.id].level)>0).map(d=>({
    id:d.id,role:skillBuildRoleGO115(d),score:Number(metrics(d,state.skills[d.id].level))||0
  })).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
  const result=[];
  for(let i=0;i<count&&pool.length;i++){
    const desired=config.roles[i%config.roles.length];
    const found=pool.findIndex(x=>x.role===desired);
    result.push(pool.splice(found<0?0:found,1)[0].id);
  }
  return result;
}
function skillBuildMetricGO115(def,level){
  const cd=Math.max(1,Number(def.cd)||1),eff=skillEff(def,level);
  if(def.heal)return skillHeal(def,level)/cd;
  if(eff)return Math.abs(Number(eff.value)||0)*Math.min(1,(Number(eff.dur)||0)/cd);
  return skillDamageMult(skillMult(def),level)/cd;
}
let skillBuildPendingGO115=null;
function showSkillBuildGO115(mode){
  const cfg=SKILL_BUILD_GO115[mode];if(!cfg)return;
  const ids=skillBuildPlanGO115(S,SKILL_DEFS,skillSlotCount(S),mode,skillBuildMetricGO115);
  if(!ids.length){toast("Aucune compétence possédée.");return;}
  skillBuildPendingGO115={mode,ids:ids.slice(),slots:skillSlotCount(S)};
  const labels={single:"Cible",area:"Zone",boost:"Amplification",guard:"Protection",heal:"Soin"};
  openModal('<div class="modalT">'+esc(cfg.title)+'</div><p class="mute small">'+esc(cfg.note)+'</p>'+
    ids.map((id,i)=>{const d=SKILL_BY_ID[id];return '<div class="itemRow"><div class="flex1"><b>'+esc(d.name)+'</b><div class="mute tiny">'+esc(labels[skillBuildRoleGO115(d)])+' · niv. '+S.skills[id].level+' · '+esc(skillEffectLine(d,S.skills[id].level))+'</div></div><b>'+ (i+1)+'</b></div>';}).join('')+
    '<p class="mute tiny mt8">Composition indicative basée sur tes compétences possédées. Aucun bonus inventé. Valider remplace uniquement les emplacements actifs.</p>'+
    '<div class="row gap6 mt8">'+btn("Annuler",{small:true,cls:"ghost",act:"closeModal"})+btn("Équiper la composition",{small:true,cls:"green",act:"applySkillBuildGO115",arg:mode})+'</div>',"Atelier tactique");
}
function skillBuildWorkshopHTMLGO115(){
  return '<section class="card frame mt8" style="padding:9px"><div class="b small" style="color:var(--purpleLit)">COMPOSITIONS TACTIQUES</div><p class="mute tiny">Adapte tes compétences au combat, sans invocation ni dépense.</p><div class="row gap4" style="flex-wrap:wrap">'+
    Object.keys(SKILL_BUILD_GO115).map(mode=>btn(SKILL_BUILD_GO115[mode].title,{small:true,cls:"blue",act:"showSkillBuildGO115",arg:mode})).join('')+'</div></section>';
}

function skillModeLabelGO155(auto){return auto?'Mode automatique : les compétences disponibles se déclenchent seules.':'Mode manuel : touche une compétence disponible dans la barre de combat pour la lancer.';}
function skillCollectionOrderGO158(defs,state){
 const slots=Array.isArray(state.skillSlots)?state.skillSlots:[];
 const owned=state.skills||{};
 const rank=d=>owned[d.id]?(slots.includes(d.id)?0:1):2;
 return defs.slice().sort((a,b)=>rank(a)-rank(b)||RARITY_ORDER.indexOf(b.rarity)-RARITY_ORDER.indexOf(a.rarity));
}
function skillCollectionProgressGO158(sk){
 if(!sk)return null;
 const level=Number(sk.level)||1;
 if(level>=RULES.SKILL_MAX_LEVEL)return {max:true,count:0,need:0,pct:100};
 const need=skillDupesNeeded(level),count=Math.max(0,Number(sk.count)||0);
 return {max:false,count,need,pct:need>0?Math.min(100,100*count/need):0};
}
// Temporary, presentation-only state. Realtime screen renders do not close these panels.
const srProgressOpen254 = new Set();
document.addEventListener("toggle", (ev) => {
  const panel = ev.target;
  const key = panel && panel.getAttribute && panel.getAttribute("data-prog-details");
  if (key) panel.open ? srProgressOpen254.add(key) : srProgressOpen254.delete(key);
}, true);
function srProgressDetails254(key, label, content) {
  return '<details class="srProgDetails254" data-prog-details="' + esc(key) + '"' +
    (srProgressOpen254.has(key) ? ' open' : '') + '><summary>' + esc(label) +
    '</summary><div class="srProgDetailsBody254">' + content + '</div></details>';
}
/* GO195: display-only collection indicators, including equipped and upgrade-ready state. */
function skillCollectionStatusGO195(progress,equipped){
 if(!progress)return {text:"À découvrir",state:"locked",label:"Compétence non possédée"};
 if(progress.max)return {text:"MAX",state:"max",label:"Niveau maximum atteint"};
 const ready=progress.need>0&&progress.count>=progress.need;
 return {text:progress.count+"/"+progress.need,state:ready?"ready":equipped?"equipped":"owned",label:ready?"Amélioration disponible":progress.count+" doublons sur "+progress.need};
}
function scrCompetences() {
  const rates = getRates("skill", S.skillMastery.level, S.ascension, starsOf(S, "skill"));
  const mreq = masteryReq(S.skillMastery.level);
  const owned = SKILL_DEFS.filter((d) => S.skills[d.id]);
  const summonCost = skillSummonCost(S);
  const starterFree = !!(window.__srStarterPacingV461 &&
    typeof window.__srStarterPacingV461.freeSkillAvailable === "function" &&
    window.__srStarterPacingV461.freeSkillAvailable(S));
  const tenCost = starterFree ? summonCost * 9 : summonCost * 10;

  let slots = "";
  const openSlots = skillSlotCount(S);
  for (let i = 0; i < openSlots; i++) {
    const sid = S.skillSlots[i];
    const def = sid && S.skills[sid] ? SKILL_DEFS.find((x) => x.id === sid) : null;
    slots += '<button type="button" class="slot" data-act="skillSlot" data-arg="' + i + '" aria-label="' +
      esc('Emplacement ' + (i + 1) + ' : ' + (def ? def.name : 'Ajouter une compétence')) + '">' + (def
      ? '<span class="skfx sigil238" style="--tone:' + def.color + '">' +
        ic(def.icon, 24) + '</span><span class="lv">' + S.skills[sid].level + "</span>"
      : ic("plus", 18)) + "</button>";
  }

  if(window.__srPracticeRequested317){
    for(let i=openSlots;i<RULES.SKILL_SLOTS_BASE;i++){
      const label=practiceSlotMilestone333("skill",i);
      slots+='<button type="button" class="slot sealed" disabled aria-label="'+esc(label)+'" style="min-width:0;opacity:.72">'+ic("lock",16)+'<small style="font-size:9px;white-space:normal">'+esc(label)+'</small></button>';
    }
  }
  const invocation = '<div class="row gap6">' +
    btn(ic("sparkle", 14) + "Invoquer · " + (starterFree ? "Gratuit" : summonCost),
      {cls:"purple",small:true,act:"summonSkill",arg:1,dis:!starterFree && S.eclat<summonCost}) +
    btn(starterFree ? "×10 · 1 offerte + " + tenCost : "×10 · " + tenCost,
      {cls:"ghost",small:true,act:"summonSkill",arg:10,dis:S.eclat<tenCost}) + '</div>' +
    (starterFree ? '<p class="srProgHint254">Ta première invocation ne coûte aucun Éclat.</p>' : '');
  const mastery = '<div class="between"><b>Maîtrise des compétences</b>' + starRow("skill","#C79BFF") +
    '<span class="pill">Niv. ' + S.skillMastery.level + '/' + RULES.MASTERY_MAX + '</span></div>' +
    '<p class="srProgHint254">' + S.skillMastery.progress + '/' + mreq + ' invocations</p>' +
    meter((S.skillMastery.progress/mreq)*100,C.purple,S.skillMastery.progress+" / "+mreq) + ascendCta("skill") +
    ratesTable(rates, S.skillMastery.level < RULES.MASTERY_MAX ? getRates("skill", S.skillMastery.level + 1, S.ascension, starsOf(S, "skill")) : null,
      "Actuel", "Niv." + (S.skillMastery.level + 1));
  const equippedCount = S.skillSlots.slice(0,openSlots).filter(id=>id&&S.skills[id]).length;
  const canAuto = heroFeatureUnlockedGO120(S,"auto"), autoMode = canAuto && !!S.autoSkills;
  const autoControl = canAuto
    ? '<button type="button" class="btn sm ' + (autoMode ? 'purple':'ghost') + '" data-act="autoSkills" aria-label="Mode automatique des compétences" aria-pressed="' + String(autoMode) + '">' + (autoMode ? 'Auto':'Manuel') + '</button>'
    : '<span class="pill" aria-label="Mode automatique débloqué à l’étage ' + HERO_FEATURE_FLOORS_GO120.auto + '">Auto · étage ' + HERO_FEATURE_FLOORS_GO120.auto + '</span>';
  return topbar("Compétences", '<span class="pill" data-act="resInfo" data-arg="eclat" style="cursor:pointer;color:#C79BFF;border-color:#9B5CF6">' + ic("eclat", 11) + fmt(S.eclat) + "</span>") +
    '<div class="pad mt6 srProg254 srSkill254">' +
    '<section class="card frame srProgHero254"><div class="srProgHead254"><div><p class="srProgKicker254">En combat · ' + equippedCount + '/' + openSlots + '</p><h2>Mes compétences</h2></div>' +
    autoControl + '</div>' +
    '<div class="row gap6 srSkillSlots254">' + slots + '</div><p class="srProgHint254">' +
    (owned.length ? 'Touche un emplacement pour le modifier.' : 'Invoque une compétence, puis place-la ici.') + '</p></section>' +
    '<section class="card frame srProgBlock254"><h2>Invoquer</h2>' + invocation + '</section>' +
    srProgressDetails254("skill-mastery","Maîtrise et taux de rareté",mastery) +
    srProgressDetails254("skill-tactics","Compositions et mode de combat",'<p class="srProgHint254">' + skillModeLabelGO155(autoMode) + '</p>' + skillBuildWorkshopHTMLGO115()) +
    '<section class="srProgBlock254"><h2>Collection <span class="pill">' + owned.length + '/' + SKILL_DEFS.length + '</span></h2>' +
      // one tab per category, plus Tout; the count tells you what is left to find
      '<div class="seg">' + ["ALL"].concat(Object.keys(SKILL_CATS)).map((k) => {
        const inCat = k === "ALL" ? SKILL_DEFS : SKILL_DEFS.filter((d) => d.cat === k);
        const have = inCat.filter((d) => S.skills[d.id]).length;
        return '<button type="button" class="' + (skillFilter === k ? "on" : "") + '" data-act="skillFilter" data-arg="' + k + '" aria-pressed="' + String(skillFilter === k) + '">' +
          (k === "ALL" ? "Tout" : SKILL_CATS[k].label) +
          '<b> ' + have + "/" + inCat.length + "</b></button>";
      }).join("") + "</div>" +
      '<div class="skGrid srSkillCollectionGO158 mt6">' + skillCollectionOrderGO158(SKILL_DEFS
        .filter((d) => skillFilter === "ALL" || d.cat === skillFilter),S)
        .map((def) => {
          const sk = S.skills[def.id];
          const rc = RARITY[def.rarity].c;
          const equipped = sk && S.skillSlots.includes(def.id);
          const progress=skillCollectionProgressGO158(sk),status=skillCollectionStatusGO195(progress,equipped);
          return '<button type="button" class="skTile' + (sk ? "" : " locked") + '" data-act="skillCard" data-arg="' + def.id +
            '" title="' + esc(def.name) + " · " + RARITY[def.rarity].label + '" style="border-color:' + rc + (sk ? ";box-shadow:inset 0 1px 0 #ffffff1a,0 0 9px " + rc + "44" : "") + '">' +
            (equipped ? '<div class="skEq"></div>' : "") +
            '<div class="sigil238" style="--tone:' + def.color + '">' + ic(def.icon, 28) + "</div>" +
            '<div class="skNm" style="color:' + (sk ? "var(--text)" : "var(--textMute)") + '">' + esc(def.name) + "</div>" +
            '<small class="srSkillRarityGO158" style="color:'+rc+'">'+esc(RARITY[def.rarity].label)+'</small>'+
            (progress?'<div class="srSkillProgressGO158" role="progressbar" aria-label="'+esc(status.label)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(progress.pct)+'"><i style="width:'+progress.pct+'%;background:'+rc+'"></i></div>':'')+
            '<small class="srSkillCountGO158" data-skill-status-go195="'+status.state+'">'+esc(status.text)+'</small>'+
            (equipped?'<small class="srSkillStateGO195">Équipée</small>':status.state==='ready'?'<small class="srSkillStateGO195">À améliorer</small>':'')+
            (sk ? '<span class="skLv">' + sk.level + "</span>" : "") +
            "</button>";
        }).join("") + "</div></section>" +
    '</div>';
}

/* ---------------- FAMILIERS ---------------- */
/* GO193: one collection pass per rarity, without altering pet identity or tie order. */
function petCollectionGroupsGO193(pets){
 const groups=Object.create(null);
 for(const p of pets){if(!groups[p.rarity])groups[p.rarity]=[];groups[p.rarity].push(p);}
 return groups;
}
function petGroupSummaryGO193(list,elementOf){
 let best=null;const counts=Object.create(null);
 for(const p of list){
  if(!best||(p.level||0)>(best.level||0))best=p;
  const id=elementOf(p).id;counts[id]=(counts[id]||0)+1;
 }
 return {best,counts};
}
function scrFamiliers() {
  const rates = getRates("pet", S.petMastery.level, S.ascension, starsOf(S, "pet"));
  const mreq = masteryReq(S.petMastery.level);
  const now = Date.now();
  const accelBtns = (targetType,id)=>runeFinishButtonGO130(targetType==="egg"?"egg:"+id:"tree");

  let eggCells = "";
  const hatching = eggsHatching(S);
  const stored = eggsStored(S);
  for (let i = 0; i < S.eggSlots; i++) {
    const egg = hatching[i];
    const eggArt = (r) => ASSETS["egg_" + String(r).toLowerCase()];
    if (!egg) { eggCells += '<div class="eggCard mute" style="opacity:.35">' +
      (eggArt("commun") ? '<img src="' + eggArt("commun") + '" style="width:22px;height:22px;object-fit:contain;filter:grayscale(1)">' : ic("egg", 20)) +
      '<div class="tiny b mt4">Vide</div></div>'; continue; }
    const remain = (egg.hatchEnd - now) / 1000;
    const ready = remain <= 0;
    eggCells += '<div class="eggCard rf" style="border-color:' + RARITY[egg.rarity].c + ";--rc:" + RARITY[egg.rarity].c + '">' +
      '<div style="position:relative;z-index:1">' +
        (eggArt(egg.rarity) ? '<img src="' + eggArt(egg.rarity) +
          '" style="width:32px;height:32px;object-fit:contain;display:block;margin:0 auto;' +
          "filter:drop-shadow(0 2px 5px #000a)\">" : ic("egg", 28)) + "</div>" + rtag(egg.rarity) +
      '<div class="tiny b" style="color:' + petElement(egg).c + ';margin-top:3px">' +
        ic(petElement(egg).icon, 9) + petElement(egg).label + "</div>" +
      '<div class="mt6">' + (ready
        ? btn("Éclore", { small: true, cls: "green", act: "collectEgg", arg: egg.id })
        : '<div class="b tiny row gap4" style="color:var(--goldLit);justify-content:center">' + ic("clock", 10) + fmtTime(remain) + "</div>" +
          '<div class="row gap4 mt6" style="flex-wrap:wrap;justify-content:center">' + accelBtns("egg", egg.id) + "</div>") +
      "</div></div>";
  }

  const byRar = petCollectionGroupsGO193(S.pets);

  const ORANGE = "#FF7A3D";
  return topbar("Familiers", '<div class="row gap4"><span class="pill" data-act="resInfo" data-arg="essence" style="cursor:pointer;color:#FFC29B;border-color:' + ORANGE + '">' + ic("essence", 11) + fmt(S.essence) + '</span><span class="pill" data-act="resInfo" data-arg="apples" style="cursor:pointer;color:#A9E06F;border-color:#6FA83C">🍎 ' + fmt(S.apples || 0) + "</span></div>") +
    '<div class="pad mt6">' +
      (() => {
        const p = S.pets.find((x) => x.id === S.activePetId);
        if (!p) {
          return '<div class="mute tiny b row gap6" style="margin-bottom:4px"><img src="' + petArt(null) +
            '" style="width:18px;height:18px;object-fit:contain;filter:grayscale(1);opacity:.5">' +
            "Aucun familier actif</div>";
        }
        const rc = RARITY[p.rarity].c;
        const lv = p.level || 0;
        const mx = petMaxLevel(p.rarity);
        const pct = petBonus(p);
        const nextPct = lv < mx ? petBonusAt(p.rarity, lv + 1, starsOf(S, "pet")) : pct;
        const cost = petUpgradeCost(p.rarity, lv);
        const treeDmg = treeSum(S, "petDmg");
        return '<div class="card frame rf" style="border-color:' + rc + ";--rc:" + rc + '">' +
          '<div class="row gap10"><img src="' + petArt(p) +
            '" style="width:66px;height:66px;object-fit:contain;filter:drop-shadow(0 4px 10px #000c)">' +
          '<div class="flex1"><div class="row gap6" style="flex-wrap:wrap">' + rtag(p.rarity) +
            '<span class="pill">' + ic(petSpecies(p).icon, 10) + petSpecies(p).label + "</span>" +
            '<span class="pill" style="color:' + petElement(p).c + ";border-color:" + petElement(p).c +
              '99">' + ic(petElement(p).icon, 10) + petElement(p).label + "</span>" +
            '<span class="pill">Niv. ' + lv + "/" + mx + "</span></div>" +
          '<div class="row gap10 mt6">' +
            '<span class="b small row gap4" style="color:#FF9C6B">' + ic("sword", 12) + "+" + fmt(Math.round(pct * (1 + treeDmg / 100))) + "%</span>" +
            '<span class="b small row gap4" style="color:var(--redLit)">' + ic("heart", 12) + "+" + fmt(Math.round(pct)) + "%</span>" +
          "</div>" +
          '<div class="mt6">' + meter((lv / mx) * 100, rc, lv + " / " + mx) + "</div></div></div>" +
          '<div class="tiny b mt6 row gap4" style="color:' + petElement(p).c + '">' +
            ic(petElement(p).icon, 11) + petElement(p).desc + "</div>" +
          (treeDmg > 0 ? '<div class="tiny b mt6 row gap4" style="color:#8FEFF4">' + ic("bolt", 10) +
            "Arbre : +" + treeDmg + "% aux dégâts des Familiers</div>" : "") +
          '<div class="divider"></div>' +
          (lv >= mx
            ? '<div class="center"><span class="pill" style="border-color:#3FB950;color:var(--greenLit)">Amélioration maximale</span>' +
              '<div class="mute tiny mt6">Fusionne pour atteindre la rareté suivante</div></div>'
            : '<div class="between"><div class="mute tiny b">PROCHAIN NIVEAU</div>' +
              '<div class="b tiny" style="color:var(--greenLit)">+' + fmt(Math.round(pct)) + "% → +" + fmt(Math.round(nextPct)) + "%</div></div>" +
              '<div class="mt6">' + btn("🍎 Améliorer · " + fmt(cost),
                { small: true, act: "upgradePet", arg: p.id, dis: (S.apples || 0) < cost,
                  style: "--bA:#FFA872;--bB:#DB6224;--bS:#7A310C;--bE:#FFD9C0;--bT:#2A0F03" }) + "</div>") +
        "</div>";
      })() +
      '<div class="card mt6"><div class="between"><div style="min-width:0"><div class="row gap4"><div class="bb gt" style="font-size:13px;letter-spacing:1px">MAÎTRISE FAMILIER</div>' +
        starRow("pet", "#FFC29B") + "</div>" +
        '<div class="mute tiny b">' + S.petMastery.progress + "/" + mreq + " œufs obtenus</div></div>" +
        '<b style="color:#FFC29B;font-size:18px;text-shadow:0 0 12px ' + ORANGE + '80">' + S.petMastery.level + "/" + RULES.MASTERY_MAX + "</b></div>" +
        '<div class="mt6">' + meter((S.petMastery.progress / mreq) * 100, ORANGE, S.petMastery.progress + " / " + mreq) + "</div>" +
        ascendCta("pet") +
        ratesTable(rates, S.petMastery.level < RULES.MASTERY_MAX ? getRates("pet", S.petMastery.level + 1, S.ascension, starsOf(S, "pet")) : null,
          "Actuel", "Niv." + (S.petMastery.level + 1), PET_RARITY_ORDER) +
        '<div class="row gap6 mt6">' +
          btn(ic("egg", 14) + "Invoquer · " + PET_SUMMON_COST, { small: true, act: "summonEgg", arg: 1,
            dis: S.essence < PET_SUMMON_COST,
            style: "--bA:#FFA872;--bB:#DB6224;--bS:#7A310C;--bE:#FFD9C0;--bT:#2A0F03" }) +
          btn("x10 · " + (PET_SUMMON_COST * 10), { small: true, act: "summonEgg", arg: 10,
            dis: S.essence < PET_SUMMON_COST * 10,
            style: "--bA:#FFA872;--bB:#DB6224;--bS:#7A310C;--bE:#FFD9C0;--bT:#2A0F03;max-width:62px" }) +
        "</div>" +
        // the nest being full is no longer a reason not to summon
        (stored.length ? '<div class="mute tiny center mt6">' + stored.length +
          " œuf" + (stored.length > 1 ? "s" : "") + " en stock · choisis manuellement lequel faire éclore</div>" : "") +
      "</div>" +
      '<div class="sect" style="margin:16px 0 9px">Œufs en stock (' + stored.length + ")</div>" +
      (stored.length ? '<div class="slotGrid">' + stored.map((e) => {
        const full = hatching.length >= S.eggSlots;
        const r = e.rarity;
        const art = ASSETS["egg_" + String(r).toLowerCase()];
        return '<div class="eggCard rf" style="border-color:' + RARITY[r].c + ';--rc:' + RARITY[r].c + '">' +
          '<div style="position:relative;z-index:1">' +
            (art ? '<img src="' + art + '" style="width:34px;height:34px;object-fit:contain;display:block;margin:0 auto;filter:drop-shadow(0 2px 5px #000a)">' : ic("egg", 28)) +
          '</div>' + rtag(r) +
          '<div class="tiny b mt4" style="color:' + petElement(e).c + '">' + ic(petElement(e).icon, 9) + petElement(e).label + '</div>' +
          '<div class="mute tiny mt4">' + fmtTime(Number(e.starterHatchSeconds)>0 ? Number(e.starterHatchSeconds) : EGG_TIMERS[r] / hatchSpeedFor(S,r)) + '</div>' +
          '<div class="mt6">' + btn("Lancer l’éclosion", { small:true, cls:"green", act:"startEgg", arg:e.id, dis:full, style:"padding:5px 9px;font-size:10.5px" }) + '</div>' +
        '</div>';
      }).join("") + '</div>' : '<div class="mute tiny center">Aucun œuf en stock.</div>') +
      '<div class="sect" style="margin:16px 0 9px">Éclosion (' + hatching.length + "/" + S.eggSlots +
        (stored.length ? ") · " + stored.length + " en réserve" : ")") + "</div>" +
      '<div class="slotGrid">' + eggCells + "</div>" +
      (!S.eggSlotGemBought && S.eggSlots < RULES.EGG_SLOT_MAX ? '<div class="mt4" style="margin-top:4px">' +
        btn("+1 Emplacement · " + ic("gem", 12) + "300" + (!heroFeatureUnlockedGO120(S,"eggSlot") ? " · étage 10" : ""),
          { cls: "purple", small: true, act: "buyEggSlot",
            dis: !heroFeatureUnlockedGO120(S,"eggSlot") || S.gems < 300, style: "padding:4px 9px;font-size:10.5px" }) + "</div>" : "") +
      (S.eggSlotGemBought && S.eggSlots < RULES.EGG_SLOT_MAX
        ? '<div class="mute tiny center mt6">Emplacement Rubis acheté · les suivants se débloquent dans l’Arbre.</div>' : "") +
      '<div class="sect" style="margin:16px 0 9px">Collection (' + S.pets.length + ")</div>" +
      '<div class="mute tiny" style="margin-bottom:2px;line-height:1.35">Fusion : ' +
        PET_RARITY_ORDER.slice(0, -1).map((r, i) => petFuseNeed(r) + " " + RARITY[r].label +
          " → 1 " + RARITY[PET_RARITY_ORDER[i + 1]].label).join(" · ") +
        ". Le Familier le plus avancé conserve son niveau, son espèce, son élément et ses Pommes investies ; " +
        "celles des doublons consommés sont remboursées.</div>" +
      (S.pets.length === 0 ? '<div class="mute tiny center" style="padding:6px 0">Aucun familier. Fais éclore un œuf.</div>'
        : PET_RARITY_ORDER.filter((r) => byRar[r]).map((r) => {
        const list = byRar[r];
        const rc = RARITY[r].c;
        const need = petFuseNeed(r);
        const isTop = PET_RARITY_ORDER.indexOf(r) >= PET_RARITY_ORDER.length - 1;
        const canFuse = need > 0 && list.length >= need;
        const group=petGroupSummaryGO193(list,petElement),best=group.best;
        const activeHere = list.some((p) => p.id === S.activePetId);
        return '<div class="itemRow" style="border-left-color:' + rc + ';flex-wrap:wrap">' +
          '<div class="imini" style="width:32px;height:32px;border-color:' + rc + '80;box-shadow:0 0 10px ' +
            rc + '3d">' + ic("paw", 19) + "</div>" +
          '<div class="flex1"><div class="b small" style="color:' + rc + '">' + RARITY[r].label + " ×" + list.length + "</div>" +
          '<div class="mute tiny b row gap6">' +
            '<span>' + ic("sword", 9) + " base +" + fmt(PET_BASE[r]) + "%</span>" +
            '<span>' + ic("heart", 9) + " base +" + fmt(PET_BASE[r]) + "%</span>" +
            '<span>max +' + fmt(Math.round(petBonusAt(r, petMaxLevel(r), starsOf(S, "pet")))) + "%</span>" +
          "</div>" +
          (best ? '<div class="mute tiny b">Meilleur : ' + esc(petFullName(best)) +
            " · niv. " + (best.level || 0) + "/" + petMaxLevel(r) + "</div>" : "") +
          '<div class="row gap4 mt6" style="flex-wrap:wrap">' +
            PET_ELEMENTS.map((el) => {
              const cnt = group.counts[el.id]||0;
              return cnt ? '<span class="tag" style="color:' + el.c + ";border-color:" + el.c +
                '66">' + ic(el.icon, 9) + el.label + " ×" + cnt + "</span>" : "";
            }).join("") + "</div>" +
          "</div>" +
          '<div class="col gap4">' +
          (activeHere
            ? '<span class="pill" style="color:var(--greenLit);border-color:#3FB950">Actif</span>'
            : btn("Activer", { small: true, cls: "ghost", act: "setPet", arg: best.id, style: "padding:5px 8px;font-size:10.5px" })) +
          (isTop ? "" : btn("Fusion", { small: true, cls: "purple", act: "fuse", arg: r,
            dis: !canFuse, style: "padding:5px 8px;font-size:10.5px" })) +
          "</div>" +
          (isTop ? "" : '<div style="width:100%;margin-top:7px">' +
            '<div class="between tiny b" style="margin-bottom:3px">' +
              '<span class="mute">DOUBLONS POUR FUSION</span>' +
              '<span style="color:' + (canFuse ? "var(--greenLit)" : "var(--textMute)") + '">' +
              Math.min(list.length, need) + " / " + need + "</span></div>" +
            meter((Math.min(list.length, need) / need) * 100, canFuse ? C.green : rc) + "</div>") +
          "</div>";
      }).join("")) +
    '<div style="height:2px"></div></div>';
}
/* ---------------- RAID ---------------- */
/* GO122: self-contained stable; all effects limited to raid rehearsal. */
function mountEffectLabelGO122(m){
 return m.role==="charge"?"+"+m.bonus+" % dégâts d’arme au boss":m.role==="armor"?"−"+m.bonus+" % dégâts reçus":"−"+m.bonus+" % recharge de la garde";
}
function mountActivePanelGO126(c){
 if(!c.mountGO122)return "";
 const def=MOUNT_ACTIVES_GO126[c.mountGO122.role];if(!def)return "";
 return '<div class="card mt6" style="padding:8px"><b>'+esc(def.name)+'</b><div class="tiny mute">'+esc(def.desc)+' Une fois par duel.</div>'+btn(c.mountActiveUsedGO126?'Capacité utilisée':'Activer '+def.name,{small:true,cls:'purple',act:'mountActiveGO126',dis:!!c.mountActiveUsedGO126||c.status!=='fight'})+'</div>';
}
/* GO127: lightweight original SVG crests, no external artwork dependency. */
let mountFilterGO127="all";
function mountPortraitGO127(m,size=68){
 const id=MOUNTS_GO122.some(d=>d.id===m.id)?m.id:null;
 if(!id)return "";
 return '<img src="art/mounts/'+id+'.svg" alt="" width="'+size+'" height="'+Math.round(size*80/96)+'" style="flex:none;object-fit:contain">';
}
function mountStableOverviewGO127(){
 const best=mountRoleRecommendationsGO127(S),labels={charge:"Offensive",armor:"Défensive",guard:"Tactique"};
 return '<div class="card frame mt8" style="padding:10px"><b>COMPARATEUR DE MONTURES</b><div class="mute tiny mt4">Meilleur bonus actuel dans chaque spécialisation. Aucun équipement automatique.</div>'+Object.keys(labels).map(role=>{
  const m=best[role];
  return '<div class="row gap6 mt6">'+(m?mountPortraitGO127(m,42):'')+'<div class="flex1"><b class="small">'+labels[role]+'</b><div class="tiny mute">'+(m?esc(m.name)+' · '+esc(mountEffectLabelGO122(m)):"Aucune monture acquise")+'</div></div></div>';
 }).join("")+'</div>';
}
/* GO192: one mount snapshot per card/filter render, shared by every filter. */
function mountInfoMatchesGO192(m,filter){
 if(!m)return false;
 return filter==="all"||(filter==="owned"&&m.owned)||(filter==="locked"&&!m.owned)||
   (filter==="fusion"&&m.owned&&m.copies>=MOUNT_FUSION_COST_GO124&&m.stars<MOUNT_STAR_CAP_GO124)||
   (filter==="training"&&m.owned&&m.next!==null)||m.role===filter;
}
function mountMatchesFilterGO144(s,def,filter){
 return mountInfoMatchesGO192(mountInfoGO122(s,def.id),filter);
}
function mountFiltersHTMLGO127(items=MOUNTS_GO122.map(def=>mountInfoGO122(S,def.id))){
 const filters=[["all","Toutes"],["owned","Acquises"],["locked","À débloquer"],["fusion","Fusion disponible"],["training","À maîtriser"],["charge","Attaque"],["armor","Défense"],["guard","Tactique"]];
 return '<div class="row gap4 mt8" style="flex-wrap:wrap" role="group" aria-label="Filtrer les montures">'+filters.map(([id,label])=>btn(label+" ("+items.filter(m=>mountInfoMatchesGO192(m,id)).length+")",{small:true,cls:mountFilterGO127===id?"blue":"ghost",act:"mountFilterGO127",arg:id})).join("")+'</div>';
}

/* GO154: active mount first, then actionable owned mounts, then locked by floor. */
function mountDisplayOrderGO154(items,activeId){
 const priority=m=>m.id===activeId&&m.owned?0:m.owned&&m.copies>=MOUNT_FUSION_COST_GO124&&m.stars<MOUNT_STAR_CAP_GO124?1:m.owned?2:3;
 return items.slice().sort((a,b)=>priority(a)-priority(b)||a.floor-b.floor);
}
function scrMountsGO122(){
 const forge=mountForgeStateGO124(S),pool=mountSummonPoolGO124(S);
 const summary=mountCollectionSummaryGO143(S);
 const state=mountStateGO122(S),active=mountSnapshotGO122(S),busy=!!(combat&&combat.ctx!=="campaign");
 const items=MOUNTS_GO122.map(def=>mountInfoGO122(S,def.id)).filter(Boolean);
 const rows=mountDisplayOrderGO154(items.filter(m=>mountInfoMatchesGO192(m,mountFilterGO127)),state.active).map(m=>{
  const on=state.active===m.id,projected=mountPermanentPreviewGO125(m,D);
  const name=esc(m.name),label=RARITY[m.rarity]?RARITY[m.rarity].label:m.rarity;
  const canFuse=m.owned&&m.copies>=MOUNT_FUSION_COST_GO124&&m.stars<MOUNT_STAR_CAP_GO124;
  const equip=m.owned?btn(on?'Retirer':'Équiper',{small:true,cls:on?'ghost':'green',act:'mountEquipGO122',arg:on?'none':m.id,dis:busy}):'';
  const fuse=m.owned?btn('Fusionner · '+MOUNT_FUSION_COST_GO124+' doublons',{small:true,cls:'purple',act:'mountFuseGO124',arg:m.id,dis:busy||!canFuse}):'';
  const projection=m.owned&&projected?'<p class="srProgHint254">Estimation hors duel (bonus non appliqué) : '+
    (m.role==='charge'?fmt(projected.weaponDamage)+' dégâts d’arme':m.role==='armor'?fmt(projected.effectiveHP)+' PV effectifs':'garde prête en '+projected.guardCooldown.toFixed(1)+' s')+'</p>':'';
  return '<article class="card frame srMountCard254'+(on?' active':'')+'"><div class="srMountCardTop254">'+mountPortraitGO127(m,76)+
    '<div><h3>'+name+'</h3><span class="srProgHint254">'+esc(label)+' · '+(m.owned?'Rang '+m.rank+'/5':'Après l’étage '+m.floor)+'</span>'+
    '<p>'+esc(mountEffectLabelGO122(m))+'</p></div><span class="pill">'+(on?'Active':m.owned?'Acquise':'À débloquer')+'</span></div>'+
    (m.owned?'<div class="srMountCta254">'+equip+(canFuse?fuse:'')+'</div>':'')+
    srProgressDetails254("mount-"+m.id,"Capacité et progression",'<p><b>'+esc(MOUNT_ACTIVES_GO126[m.role].name)+'</b> · '+
      esc(MOUNT_ACTIVES_GO126[m.role].desc)+'</p>'+projection+(m.owned?'<p>Évolution '+m.stars+'/3 ★ · '+m.copies+' doublon(s)</p>'+
      (canFuse?'':fuse)+'<p class="srProgHint254">'+(m.next===null?'Maîtrise maximale':m.wins+' / '+m.next+' duels gagnés avec cette monture')+
      '</p>'+meter(100*m.wins/(m.next||20),C.gold):''))+'</article>';
 }).join("");
 const general='<p>Débloque des montures en campagne et gagne des duels d’entraînement pour les maîtriser. Leurs bonus s’appliquent uniquement aux duels gratuits.</p>'+
  '<p>Collection : '+summary.owned+'/'+summary.total+' · Maîtrise max. : '+summary.mastered+'/'+summary.total+' · Fusion max. : '+summary.fullyFused+'/'+summary.total+
  ' · '+summary.readyToFuse+' prêtes à fusionner.</p>'+meter(100*summary.owned/Math.max(1,summary.total),C.gold)+mountStableOverviewGO127();
 return topbar("Montures")+'<div class="pad mt6 srProg254 srMount254"><section class="card frame srProgHero254"><div class="srProgHead254">'+
  '<div><p class="srProgKicker254">En duel d’entraînement</p><h2>'+(active?esc(active.name):'Aucune monture active')+'</h2>'+
  '<p class="srProgHint254">'+(summary.active?esc(mountEffectLabelGO122(summary.active)):'Choisis une monture débloquée dans ton écurie.')+'</p></div>'+
  (summary.active?mountPortraitGO127(summary.active,86):'')+'</div>'+
  btn("Duels d’entraînement",{small:true,cls:"blue",act:"go",arg:"raid",dis:busy})+'</section>'+
  '<section class="card frame srProgBlock254"><div class="srProgHead254"><h2>Invoquer un doublon</h2><span class="pill">'+forge.seals+'/100 sceaux</span></div>'+
  btn("Invoquer · 3 sceaux",{small:true,cls:"purple",act:"mountSummonGO124",dis:busy||forge.seals<3||!pool.length})+
  srProgressDetails254("mount-invocation","Comment gagner des sceaux ?",'<p>Chaque duel gagné rapporte un sceau. Chaque tirage coûte 3 sceaux et choisit au hasard parmi les '+pool.length+
    ' montures débloquées éligibles. La fusion coûte 3 doublons et ajoute 2 points de bonus en duel par étoile (3 étoiles max.), sans minerai ni rubis.</p>')+'</section>'+
  '<section class="srProgBlock254"><h2>Mon écurie <span class="pill">'+summary.owned+'/'+summary.total+'</span></h2><p class="srProgHint254">'+
  (summary.next?'À débloquer : '+esc(summary.next.name)+' · étage '+summary.next.floor:'Toutes les montures débloquées.')+'</p>'+
  mountFiltersHTMLGO127(items)+(rows||'<p class="srProgHint254">Aucune monture dans ce filtre.</p>')+'</section>'+
  srProgressDetails254("mount-guide","Guide et comparateur",general)+'</div>';
}

function raidContractPanelGO119(link){
 const q=raidContractViewGO119(S.raidContractsGO119,Date.now());
 const row=(label,n,max)=>'<div class="mt6"><div class="between"><b class="small">'+label+'</b><span class="pill" style="color:'+(n>=max?'var(--greenLit)':'var(--textMute)')+'">'+Math.min(n,max)+'/'+max+(n>=max?' ✓':'')+'</span></div>'+meter(100*Math.min(n,max)/max,C.cyan)+'</div>';
 return '<section class="card frame mt8" style="padding:10px"><div class="bb small" style="color:var(--goldLit)">CONTRATS TACTIQUES</div><div class="mute tiny">Objectifs de maîtrise sans récompense matérielle. Heure locale, semaine du lundi au dimanche.</div>'+
 '<div class="sect mt8">Aujourd’hui</div>'+row("Remporter un duel",q.daily?1:0,1)+row("Gagner avec une garde réussie",q.dailyGuard?1:0,1)+
 '<div class="sect mt8">Cette semaine</div>'+row("Vaincre trois boss différents",q.bosses.length,3)+row("Contrer cinq attaques en duels gagnés",q.guards,5)+
 '<div class="mute tiny mt6">Boss vaincus : '+(q.bosses.length?q.bosses.map(id=>esc(RAID_BOSSES[id].name)).join(" · "):"aucun")+'</div>'+
 (link?'<div class="mt8">'+btn("Rejoindre les raids",{small:true,cls:"blue",act:"go",arg:"raid"})+'</div>':'')+'</section>';
}

const raidDetailOpen343=new Set();
document.addEventListener("toggle",e=>{
 const id=e.target.dataset?.raidDetail343;
 if(id)e.target.open?raidDetailOpen343.add(id):raidDetailOpen343.delete(id);
},true);
function raidRecap364(r){
 const meta=r&&RAIDS[r.raidId],again=meta&&S.raids[r.raidId];
 if(!meta||!again)return '';
 const pay=r.reward&&typeof r.reward==='object'?r.reward:{credited:Number(r.reward)||0,repaid:0};
 const ready=raidCampaignReady(S,again.level),keys=Number(again.keys)||0;
 const line=r.won?('+'+fmt(Math.max(0,Number(pay.credited)||0))+' '+esc(meta.reward)):'Aucune clé utilisée';
 const cost=r.won?'1 clé '+(r.usedUniversal?'universelle':'de raid')+' utilisée':'Ta clé est conservée';
 const extra=r.won&&pay.repaid>0?'<small>Ajustement : −'+fmt(pay.repaid)+' '+esc(meta.reward)+'</small>':'';
 const next=!ready?'Niveau suivant verrouillé par la campagne':keys<=0?'Aucune clé de ce raid restante':keys+(keys===1?' clé restante':' clés restantes');
 return '<section class="raidRecap364" aria-label="Résultat du raid"><div class="raidRecapTop364">'+
  '<div><small>'+esc(meta.name)+' · '+raidLevelLabel(r.level)+'</small><strong>'+(r.won?'Victoire':'Défaite')+'</strong></div>'+
  '<b>'+line+'</b></div><div class="raidRecapNote364">'+cost+extra+'</div>'+
  '<div class="raidRecapBtns364">'+
  (ready&&keys>0?btn(r.won&&again.level>r.level?'Niveau suivant':'Réessayer',{cls:'green',act:'retryRaid364'}):'')+
  btn('Retour aux raids',{cls:'ghost',act:'closeRaid'})+'</div><small>'+esc(next)+'</small></section>';
}
function raidMenuCompact343(){
 const universal=Number(S.universalKeys)||0;
 const order=["minerai",...RAID_IDS.filter(id=>id!=="minerai")];
 const cards=order.map(id=>{
  const r=S.raids[id],meta=RAIDS[id],ready=raidCampaignReady(S,r.level),ref=raidReferenceCampaignLabel(r.level);
  const keys=Number(r.keys)||0;
  const launch=(label,key,dis,cls)=>btn(label,{small:true,cls,act:"startRaid",arg:id,arg2:key,dis});
  const main=!ready?'<small class="raidCompactLock343">Campagne '+esc(ref)+' requise</small>':
   keys>0?launch("Entrer","0",false,"green"):
   universal>0?launch("Clé universelle","1",false,"blue"):'<small class="raidCompactLock343">Plus de clé</small>';
  return '<section class="raidCard raidCompactCard343" data-raid-card363="'+id+'" style="--raidAccent363:'+meta.color+'">'+
   '<div class="raidCompactMain343"><div><strong>'+esc(meta.name)+'</strong><span>+'+
   fmt(raidReward(id,r.level))+' '+esc(meta.reward)+'</span><small>'+keys+(keys===1?' clé de raid':' clés de raid')+'</small></div>'+main+'</div>'+
   '<details data-raid-detail343="'+id+'"'+(raidDetailOpen343.has(id)?' open':'')+'><summary>Détails</summary>'+
   '<p>Niv. '+raidLevelLabel(r.level)+' · Record '+(r.record>0?raidLevelLabel(r.record):'—')+' · Campagne '+esc(ref)+'<br>'+
   raidEnemyCount(id,r.level)+' ennemis · '+fmt(raidEnemyHP(id,r.level))+' PV · '+fmt(raidEnemyDamage(id,r.level))+' dégâts</p>'+
   (ready&&keys>0&&universal>0?launch("Utiliser une clé universelle","1",false,"ghost"):'')+'</details></section>';
 }).join("");
 return topbar("Raids",'<button type="button" class="pill" data-act="resInfo" data-arg="key" aria-label="Infos sur les clés universelles">'+ic("key",11)+universal+'</button>')+
 '<div class="pad raidCompact343 raidAccess363"><div class="raidCompactKeys343"><strong>Clés universelles : '+universal+'</strong>'+
 btn(ic("tv",12)+"+1 clé",{small:true,cls:"blue",act:"adKey",dis:universal>=RULES.UNIVERSAL_KEY_CAP||S.adKeysToday>=RULES.UNIVERSAL_KEY_DAILY})+
 '</div>'+(raidResult?raidRecap364(raidResult):'<p class="raidKeyHint363">Une clé est utilisée seulement si tu gagnes.</p>')+cards+
 '<details class="raidCompactRules343"><summary>Comment fonctionnent les clés ?</summary><p>'+
 RULES.RAID_FREE_KEYS+' clés gratuites par raid et par jour. Défaite ou abandon : la clé est conservée.</p></details></div>';
}

function scrRaid() {
  const running = combat && combat.ctx === "raid" && !combat.trial;
  if (running) {
    const rm = RAIDS[combat.raidId];
    if(combat.raidPracticeGO117){const c=combat;return topbar("Duel d’entraînement")+'<div id="arenaSlot"></div>'+combatBarHTML()+'<div class="pad mt6"><div class="card frame"><b>'+esc(RAID_BOSSES[c.raidId].name)+' · '+raidLevelLabel(c.raidLevel)+'</b>'+(c.mountGO122?'<div class="row gap6 mt4">'+mountPortraitGO127(c.mountGO122,48)+'<div class="small">Monture : '+esc(c.mountGO122.name)+' · '+esc(mountEffectLabelGO122(c.mountGO122))+'</div></div>':'')+'<p class="mute tiny">Duel sans clé ni récompense. Garde : −50 % de dégâts subis pendant 3 s, recharge 12 s. Attaque spéciale annoncée : active la garde juste avant l’impact pour ouvrir 4 s de vulnérabilité (+25 % de dégâts infligés au boss). À mi-PV, phase 2 plus agressive.</p><div id="raidPracticeGuardStatusGO118" class="tiny b" style="color:var(--cyan)">Garde disponible</div>'+btn("Activer la garde",{small:true,cls:"blue",act:"raidPracticeGuardGO117"})+mountActivePanelGO126(c)+'<div class="mt6">'+btn("Quitter l’entraînement",{small:true,cls:"ghost",act:"abortRaid"})+'</div></div></div>';}
    return topbar(rm.name) + '<div id="arenaSlot"></div>' + combatBarHTML() +
      '<div class="pad mt6"><div class="card frame center">' +
      '<div class="row gap8" style="justify-content:center">' + ic(rm.icon, 22) +
      '<span class="bb gt" style="font-size:14px;letter-spacing:1.2px">RAID EN COURS</span></div>' +
      '<div class="mute small mt6">Niveau ' + raidLevelLabel(combat.raidLevel) +
      ' · réf. ' + esc(raidReferenceCampaignLabel(combat.raidLevel)) + " · récompense " +
      '<b style="color:' + rm.color + '">' + fmt(raidReward(combat.raidId, combat.raidLevel)) + " " + rm.reward + "</b></div>" +
      '<div class="mt10">' + btn("Abandonner", { cls: "dark", small: true, act: "abortRaid" }) + "</div></div></div>";
  }
  if(window.__srPracticeRequested317)return raidMenuCompact343();
  const cards = RAID_IDS.map((id) => {
    const r = S.raids[id], meta = RAIDS[id];
    const bonus = (S.raidKeyAlloc || {})[id] || 0;
    const cap = RULES.RAID_KEY_CAP + bonus;
    const ready = raidCampaignReady(S, r.level);
    const label = raidLevelLabel(r.level);
    const recordLabel = r.record > 0 ? raidLevelLabel(r.record) : "—";
    const refLabel = raidReferenceCampaignLabel(r.level);
    const detail = "Niv " + label + "/" + raidLevelLabel(RULES.RAID_MAX_LEVEL) + " · rec " + recordLabel +
      " · réf. " + refLabel + " · " + raidEnemyCount(id, r.level) +
      " ennemis · " + fmt(raidEnemyHP(id, r.level)) + " PV";
    return '<div class="raidCard" style="border-left-color:' + meta.color + '" title="' + esc(detail) +
      " · " + fmt(raidEnemyDamage(id, r.level)) + ' dégâts">' +
      '<div class="row gap8">' +
        '<div class="imini" style="width:28px;height:28px;background:linear-gradient(180deg,' + meta.color + '33,' + meta.color +
        '0f);border-color:' + meta.color + ';box-shadow:0 0 11px ' + meta.color + '47">' + ic(meta.icon, 16) + "</div>" +
        '<div class="flex1"><div class="b small row gap4" style="justify-content:space-between">' +
          '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + meta.name + "</span>" +
          '<span style="color:' + meta.color + ';flex:0 0 auto">+' + fmt(raidReward(id, r.level)) + " " + meta.reward + "</span></div>" +
        '<div class="mute tiny b row gap4">' + ic("key", 10) + r.keys + "/" + cap + " · " + detail + "</div></div>" +
        btn(ic("key", 12) + "Lancer", { small: true, cls: "green", act: "startRaid", arg: id, arg2: "0",
          dis: r.keys <= 0 || !ready, style: "width:auto;padding:5px 9px" }) +
        btn(ic("star", 12), { small: true, cls: "ghost", act: "startRaid", arg: id, arg2: "1",
          dis: S.universalKeys <= 0 || !ready, style: "width:auto;padding:5px 8px" }) +
      "</div>" +
      '<div class="mt6">'+btn("Duel d’entraînement · gratuit",{small:true,cls:"ghost",act:"raidPracticeGO117",arg:id,dis:!raidPracticeAllowedGO117(S,id,r.level)})+'</div>'+(!ready
        ? '<div class="notice mt6 tiny b" style="padding:6px">🔒 Campagne requise : ' + esc(refLabel) + "</div>"
        : (r.level >= RULES.RAID_MAX_LEVEL && r.record >= RULES.RAID_MAX_LEVEL
          ? '<div class="notice mt6 tiny b center" style="padding:6px;color:var(--goldLit)">Palier maximum ' + raidLevelLabel(RULES.RAID_MAX_LEVEL) + ' atteint · rejouable pour les récompenses</div>'
          : "")) +
      "</div>";
  }).join("");

  return topbar("Raids", '<span class="pill" data-act="resInfo" data-arg="key" style="cursor:pointer;color:var(--goldLit);border-color:var(--goldDim)">' + ic("key", 11) + S.universalKeys + "</span>") +
    '<div class="pad mt6">' +
      '<div class="card frame"><div class="between"><div><div class="bb small">Clés universelles</div>' +
        '<div class="mute tiny b">' + S.universalKeys + "/" + RULES.UNIVERSAL_KEY_CAP + " · " +
        (RULES.UNIVERSAL_KEY_DAILY - S.adKeysToday) + " pub restantes aujourd'hui</div></div>" +
        btn(ic("tv", 14) + "+1 clé", { small: true, cls: "blue", act: "adKey",
          dis: S.universalKeys >= RULES.UNIVERSAL_KEY_CAP || S.adKeysToday >= RULES.UNIVERSAL_KEY_DAILY,
          style: "width:auto;padding:7px 10px" }) + "</div>" +
        '<div class="mt8">' + meter((S.universalKeys / RULES.UNIVERSAL_KEY_CAP) * 100, C.gold,
          S.universalKeys + " / " + RULES.UNIVERSAL_KEY_CAP) + "</div>" +
        '<div class="mute tiny mt6">' + RULES.RAID_FREE_KEYS + " clés gratuites par raid chaque jour, plafond " +
        RULES.RAID_KEY_CAP + ". Le bouton ★ utilise une clé universelle.</div></div>" +
      raidContractPanelGO119(false) + '<div class="sect">Raids disponibles · 1-1 → ' + raidLevelLabel(RULES.RAID_MAX_LEVEL) + '</div>' + cards +
      '<div class="mute tiny center mt6">Chaque niveau Raid correspond à une progression Campagne environ 2× plus loin. Victoire : clé consommée, récompense et niveau suivant. Défaite/abandon : clé conservée.</div>' +
    '<div style="height:2px"></div></div>';
}

/* ---------------- MÉGA BOSS ---------------- */
function scrMegaRaid() {
  const running = combat && combat.ctx === "mega";
  if (running) {
    const def = bossFor(combat.floor);
    const already = !!S.megaBossClears[String(combat.floor)];
    return topbar("Méga Boss", '<span class="pill" style="color:#A9E06F;border-color:#6FA83C">🍎 ' +
      fmt(S.apples || 0) + "</span>") + '<div id="arenaSlot"></div>' + combatBarHTML() +
      '<div class="pad mt6"><div class="card frame center" style="border-left-color:#E5484D">' +
        '<div class="row gap8" style="justify-content:center">' + ic("skull", 22) +
          '<span class="bb gt" style="font-size:14px;letter-spacing:1.2px">MÉGA-BOSS EN COURS</span></div>' +
        '<div class="mute small mt6">Étage Méga ' + megaLevelForFloor(combat.floor) + " · Méga-" + esc(def.name) +
          " · référence Boss normal étage " + fmtInt(combat.floor) +
          ' · <b style="color:var(--redLit)">Boss uniquement · PV ×10 · dégâts ×10</b></div>' +
        '<div class="tiny b mt6" style="color:#A9E06F">' +
          (already ? "Boss déjà vaincu · replay : 0 Pomme"
            : "Première victoire : +" + fmt(megaAppleFirstClearReward(combat.floor, S)) + " 🍎") + "</div>" +
        '<div class="mt10">' + btn("Abandonner", { cls: "dark", small: true, act: "abortMega" }) +
          "</div></div></div>";
  }

  const floors = megaBossFloors(S);
  const cleared = floors.filter((f) => S.megaBossClears[String(f)]);
  const next = nextMegaBossFloor(S);
  const appleBoost = 0;
  let challenge;
  if (!floors.length) {
    challenge = '<div class="card frame center" style="border-left-color:#E5484D">' + ic("lock", 30) +
      '<div class="bb gt mt6" style="font-size:14px">MÉGA BOSS VERROUILLÉ</div>' +
      '<div class="mute small mt6">Atteins le niveau personnage requis pour déverrouiller le Méga Boss.</div></div>';
  } else if (next !== null) {
    const def = bossFor(next);
    const preview = makeMegaBossEnemy(next);
    const reward = megaAppleFirstClearReward(next, S);
    challenge = '<div class="card frame" style="border-left-color:#E5484D">' +
      '<div class="between"><div class="row gap9">' +
        '<div class="imini" style="width:38px;height:38px;border-color:#E5484D;background:#E5484D1f">' + ic("skull", 22) + "</div>" +
        '<div><div class="bb" style="color:var(--redLit);font-size:14px">Étage Méga ' + megaLevelForFloor(next) + " · Méga-" + esc(def.name) + "</div>" +
        '<div class="mute tiny b">100 % Boss · aucune Élite · référence Boss normal étage ' + fmtInt(next) + "</div></div></div>" +
        '<span class="pill" style="color:#A9E06F;border-color:#6FA83C">+' + fmt(reward) + " 🍎</span></div>" +
      '<div class="row gap6 mt8" style="flex-wrap:wrap">' +
        '<span class="pill">' + ic("heart", 10) + fmt(preview.maxHP) + " PV</span>" +
        '<span class="pill">' + ic("flame", 10) + fmt(preview.dmg) + " dégâts</span>" +
        '<span class="pill" style="color:var(--redLit);border-color:#E5484D">PV ×10 · dégâts ×10</span></div>' +
      '<div class="notice mt8 tiny">Chaque étage Méga est un Boss. Étage Méga ' + megaLevelForFloor(next) +
        " = 10× la puissance du Boss normal de l’étage " + fmtInt(next) + ". " +
        "Aucune Élite, aucune clé requise. La première victoire donne les Pommes et 2× les accélérateurs de ce Boss normal.</div>" +
      '<div class="mt8">' + btn(ic("skull", 14) + "Affronter", { cls: "red", act: "startMega", arg: next }) +
        "</div></div>";
  } else {
    const maxMega = floors.length ? megaLevelForFloor(floors[floors.length - 1]) : 0;
    challenge = '<div class="card frame center" style="border-left-color:#3FB950">' + ic("trophy", 30) +
      '<div class="bb gt mt6" style="font-size:14px">PROGRESSION MÉGA-BOSS TERMINÉE</div>' +
      '<div class="mute small mt6">Tous les niveaux Méga jusqu’au niveau ' + fmtInt(maxMega) +
        " sont vaincus. Les Boss de Campagne ne bloquent plus la progression Méga.</div></div>";
  }

  const history = cleared.slice().reverse().slice(0, 5).map((floor) => {
    const def = bossFor(floor);
    return '<div class="card mt6" style="padding:6px 8px"><div class="between"><div>' +
      '<div class="b small">Étage Méga ' + megaLevelForFloor(floor) + " · Méga-" + esc(def.name) +
      " · réf. étage " + fmtInt(floor) + "</div>" +
      '<div class="mute tiny">Première récompense récupérée · replay : 0 Pomme</div></div>' +
      btn("Rejouer", { small: true, cls: "ghost", act: "startMega", arg: floor,
        style: "width:auto;padding:5px 9px" }) + "</div></div>";
  }).join("");

  return topbar("Méga Boss", '<span class="pill" data-act="resInfo" data-arg="apples" ' +
    'style="cursor:pointer;color:#A9E06F;border-color:#6FA83C">🍎 ' + fmt(S.apples || 0) + "</span>") +
    '<div class="pad mt6">' +
      '<div class="card"><div class="between"><div><div class="bb small">Progression Méga Boss · Boss uniquement</div>' +
        '<div class="mute tiny b">' + cleared.length + "/" + floors.length + " Boss Méga vaincus vers le prochain niveau · aucune Élite</div></div>" +
        '<span class="pill" style="color:#A9E06F;border-color:#6FA83C">Gain Pommes +' + appleBoost + "%</span></div>" +
        '<div class="mt8">' + meter(floors.length ? cleared.length / floors.length * 100 : 0, C.red,
          cleared.length + " / " + floors.length) + "</div>" +
        '<div class="mute tiny mt6">Cette ancienne récompense est désactivée. Les replays ne donnent jamais de Pomme.</div></div>' +
      '<div class="sect">Prochain défi</div>' + challenge +
      (history ? '<div class="sect">Méga-Boss vaincus</div>' + history : "") +
    '<div style="height:2px"></div></div>';
}


/* ---------------- SANCTUAIRE ---------------- */
/* V30 — le Sanctuaire devient un vrai mini-jeu de merge.
   Les anciennes ressources Minerai / Éclat / Essence / Poussière ne sont plus
   consommées ici : elles continuent d'exister dans leurs systèmes d'origine. */
const SANCT_MERGE_ORDER = ["COMMUN","PEU_COMMUN","RARE","EPIQUE","MYTHIQUE","LEGENDAIRE","DIVIN"];
const SANCT_MERGE_COLOR = {
  COMMUN:"#9FB0C8", PEU_COMMUN:"#57C785", RARE:"#3FA7FF", EPIQUE:"#B15CF6",
  MYTHIQUE:"#FF7A3D", LEGENDAIRE:"#F5C542", DIVIN:"#FFB52E"
};
const SANCT_MERGE_NAME = {
  COMMUN:"Commun", PEU_COMMUN:"Peu commun", RARE:"Rare", EPIQUE:"Épique",
  MYTHIQUE:"Mythique", LEGENDAIRE:"Légendaire", DIVIN:"Divin"
};
const SANCT_SUPPLIER_MAX = 15;
const SANCT_BOARD_SIZE = 16;
function sanctBoardCapacity(st){return Math.max(16,Math.min(32,Math.max(16+Math.max(0,Math.floor(Number(st&&st.boardExpansions)||0)),Array.isArray(st&&st.mergeBoard)?st.mergeBoard.length:0)));}
const SANCT_MERGE_RECIPES = [
  {id:"impulsion",name:"Impulsion",req:{RARE:2},kind:"accel",mins:5,qty:1,secret:false},
  {id:"distorsion",name:"Distorsion",req:{RARE:1,EPIQUE:1},kind:"accel",mins:15,qty:1,secret:false},
  {id:"ancrage",name:"Ancrage",req:{EPIQUE:2},kind:"seal",qty:1,secret:false},
  {id:"chrono_sceau",name:"Chrono-Sceau",req:{EPIQUE:1,MYTHIQUE:1},kind:"accel",mins:30,qty:1,secret:true,unlock:"MYTHIQUE"},
  {id:"grand_ancrage",name:"Grand Ancrage",req:{MYTHIQUE:2},kind:"seal",qty:3,secret:true,unlock:"MYTHIQUE"},
  {id:"rupture",name:"Rupture temporelle",req:{MYTHIQUE:1,LEGENDAIRE:1},kind:"accel",mins:60,qty:2,secret:true,unlock:"LEGENDAIRE"},
  {id:"sceau_divin",name:"Sceau divin",req:{DIVIN:1},kind:"seal",qty:8,secret:true,unlock:"DIVIN"},
];
function sanctMergeState() {
  if (!S.sanctuary) S.sanctuary={slotA:null,slotB:null,discovered:{},fusions:0,stabilitySeals:0};
  const st=S.sanctuary;
  if (!Array.isArray(st.mergeBoard)) st.mergeBoard=[];
  const capacity=sanctBoardCapacity(st);
  while(st.mergeBoard.length<capacity) st.mergeBoard.push(null);
  /* V559: never truncate a paid board or silently destroy its contents. */
  if(st.mergeBoard.length>capacity) st.boardExpansions=Math.max(Number(st.boardExpansions)||0,st.mergeBoard.length-16);
  if (!Number.isFinite(st.supplierLevel)) st.supplierLevel=1;
  st.supplierLevel=Math.max(1,Math.min(SANCT_SUPPLIER_MAX,Math.floor(st.supplierLevel)));
  if (!Number.isFinite(st.supplierProgress)) st.supplierProgress=0;
  if (!st.mergeDiscovered || typeof st.mergeDiscovered!=="object") st.mergeDiscovered={};
  if (!Number.isFinite(st.mergeCrafts)) st.mergeCrafts=0;
  if (!Number.isFinite(st.mergeFusions)) st.mergeFusions=0;
  if (!Number.isFinite(st.mergeSelected)) st.mergeSelected=-1;
  if (st.mergeFocusRecipe==null) st.mergeFocusRecipe="";
  return st;
}
function sanctSupplierTier(level) {
  if(level>=13) return "EPIQUE";
  if(level>=9) return "RARE";
  if(level>=5) return "PEU_COMMUN";
  return "COMMUN";
}
const SANCT_SUPPLIER_UNLOCK = {COMMUN:1,PEU_COMMUN:5,RARE:9,EPIQUE:13};
function sanctSupplierUnlocked(level) {
  return ["COMMUN","PEU_COMMUN","RARE","EPIQUE"].filter((r)=>level>=SANCT_SUPPLIER_UNLOCK[r]);
}
function sanctSupplierPrice(level,rarity) {
  const r=rarity||sanctSupplierTier(level), unlock=SANCT_SUPPLIER_UNLOCK[r]||1;
  const base=250*unlock*unlock;
  const discount=Math.min(0.30,Math.max(0,Math.max(1,level)-unlock)*0.03);
  return Math.max(25,Math.round((base*(1-discount))/25)*25);
}
function sanctSupplierNeed(level) { return 5+Math.floor((Math.max(1,level)-1)/2); }
function sanctMergeNext(r) { const i=SANCT_MERGE_ORDER.indexOf(r); return i>=0&&i<SANCT_MERGE_ORDER.length-1?SANCT_MERGE_ORDER[i+1]:null; }
function sanctMergeCount(st,r) { return st.mergeBoard.reduce((n,x)=>n+(x===r?1:0),0); }
function sanctMergeReqText(req) { return Object.keys(req).map((r)=>req[r]+"× "+SANCT_MERGE_NAME[r]).join(" + "); }
function sanctMergeRecipeKnown(st,r) { return !r.secret || !!st.mergeDiscovered[r.id]; }
function sanctMergeRecipeReady(st,r) { return Object.keys(r.req).every((k)=>sanctMergeCount(st,k)>=r.req[k]); }
function sanctMergeRecipeMissing(st,r) {
  return Object.keys(r.req).map((k)=>({r:k,n:Math.max(0,r.req[k]-sanctMergeCount(st,k))})).filter((x)=>x.n>0);
}
function sanctMergeRecipeOutput(r) {
  if(r.kind==="seal") return r.qty+"× Sceau"+(r.qty>1?"x":"")+" de stabilité";
  const a=ACCEL_DEFS.find((x)=>x.mins===r.mins) || ACCEL_DEFS.reduce((best,x)=>!best||Math.abs(x.mins-r.mins)<Math.abs(best.mins-r.mins)?x:best,null);
  return r.qty+"× Accél. "+(a?a.label:(r.mins+" min"));
}
function sanctIsLocked(st,i){return !!((st.mergeLockedSlots&&st.mergeLockedSlots[i])||(st.mergeLockedRarities&&st.mergeLockedRarities[st.mergeBoard[i]]));}
function sanctMergePair(st) {
  for(let i=0;i<st.mergeBoard.length;i++){
    const r=st.mergeBoard[i]; if(!r||sanctIsLocked(st,i)||!sanctMergeNext(r)||Number(st.mergePurchaseProtectionUntil)>Date.now()&&Number(st.mergePurchaseProtectionSlot)===i) continue;
    for(let j=i+1;j<st.mergeBoard.length;j++) if(st.mergeBoard[j]===r&&!sanctIsLocked(st,j)&&!(Number(st.mergePurchaseProtectionUntil)>Date.now()&&Number(st.mergePurchaseProtectionSlot)===j)) return [i,j,r];
  }
  return null;
}
function sanctMergeDiscover(st,rarity) {
  SANCT_MERGE_RECIPES.forEach((r)=>{
    if(r.secret && r.unlock===rarity) st.mergeDiscovered[r.id]=true;
  });
}
function sanctMergeOrb(r,inner) {
  const c=SANCT_MERGE_COLOR[r]||"#9FB0C8";
  return '<div style="width:42px;height:42px;border-radius:50%;margin:auto;background:radial-gradient(circle at 34% 27%,#fff 0 6%, '+c+' 18%, '+shade(c,-28)+' 72%, #090D16 100%);box-shadow:inset 0 0 0 2px #ffffff33,0 0 13px '+c+'66;display:flex;align-items:center;justify-content:center;color:#08101E;font-weight:950;font-size:10px">'+(inner||"")+'</div>';
}
function scrSanctuaire() {
  const unlocked=sanctuaryUnlocked(S);
  const st=sanctMergeState();
  if(!unlocked) return topbar("Sanctuaire",'<span class="pill">Fusion de couleurs</span>')+
    '<div class="pad mt8"><div class="card frame center" style="padding:18px 12px;border-left-color:#9B5CF6">'+ic("lock",36)+
    '<div class="bb gt mt8" style="font-size:16px">SANCTUAIRE SCELLÉ</div><div class="dim small mt8" style="line-height:1.55">Vaincs ton premier Méga-Boss pour réveiller le Sanctuaire.<br>Tu pourras ensuite acheter des couleurs avec de l’Or et les fusionner manuellement.</div></div></div>';

  const lvl=st.supplierLevel, tier=sanctSupplierTier(lvl), price=sanctSupplierPrice(lvl,tier), need=sanctSupplierNeed(lvl), unlockedColors=sanctSupplierUnlocked(lvl);
  const maxed=lvl>=SANCT_SUPPLIER_MAX;
  const boardFull=st.mergeBoard.every(Boolean);
  const pair=sanctMergePair(st);
  const readyRecipes=SANCT_MERGE_RECIPES.filter((r)=>sanctMergeRecipeKnown(st,r)&&sanctMergeRecipeReady(st,r));
  const focus=SANCT_MERGE_RECIPES.find((r)=>r.id===st.mergeFocusRecipe&&sanctMergeRecipeKnown(st,r)) || readyRecipes[0] || SANCT_MERGE_RECIPES.find((r)=>sanctMergeRecipeKnown(st,r));
  let rec;
  if(readyRecipes.length) rec={title:"Fabriquer "+readyRecipes[0].name,sub:sanctMergeRecipeOutput(readyRecipes[0]),act:"sanctRecipeCraft",arg:readyRecipes[0].id,cls:"green"};
  else if(pair) rec={title:"Fusion disponible",sub:"Deux couleurs "+SANCT_MERGE_NAME[pair[2]]+" peuvent être fusionnées manuellement.",act:"sanctSelectPair",arg:"",cls:"purple"};
  else rec={title:"Acheter une couleur "+SANCT_MERGE_NAME[tier],sub:fmt(price)+" Or · meilleure couleur disponible",act:"sanctMergeBuy",arg:tier,cls:"blue"};

  const board=st.mergeBoard.map((r,i)=>{
    if(!r) return '<div class="card center sanctMergeCell sanctMergeEmpty" data-sanct-slot="'+i+'" style="height:72px;padding:7px;border-style:dashed;opacity:.55"><div style="font-size:18px">＋</div><div class="mute" style="font-size:8px">VIDE</div></div>';
    const c=SANCT_MERGE_COLOR[r];
    return '<div class="card center sanctMergeCell sanctMergePiece" data-sanct-slot="'+i+'" data-sanct-rarity="'+r+'" style="height:72px;padding:7px;border-color:'+c+'">'+sanctMergeOrb(r,'')+'<div class="b" style="font-size:8.5px;color:'+c+';margin-top:4px">'+SANCT_MERGE_NAME[r].toUpperCase()+'</div></div>';
  }).join('');

  const locks='<div class="card frame mt8"><div class="b small">🔒 Protection des fusions automatiques</div><div class="mute tiny mt4">Verrouille une pièce précise ou toutes les pièces d’une rareté. Les pièces protégées ne seront pas fusionnées par le bouton automatique ni par le petit fusionneur.</div><div class="row gap4 mt8" style="flex-wrap:wrap">'+st.mergeBoard.map((r,i)=>r?'<button class="btn sm '+(st.mergeLockedSlots&&st.mergeLockedSlots[i]?'gold':'dark')+'" data-merge-lock-slot="'+i+'">'+(st.mergeLockedSlots&&st.mergeLockedSlots[i]?'🔒':'🔓')+' Case '+(i+1)+' · '+SANCT_MERGE_NAME[r]+'</button>':'').join('')+'</div><div class="row gap4 mt8" style="flex-wrap:wrap">'+SANCT_MERGE_ORDER.map((r)=>'<button class="btn sm '+(st.mergeLockedRarities&&st.mergeLockedRarities[r]?'gold':'dark')+'" data-merge-lock-rarity="'+r+'">'+(st.mergeLockedRarities&&st.mergeLockedRarities[r]?'🔒':'🔓')+' '+SANCT_MERGE_NAME[r]+'</button>').join('')+'</div></div>';
  const recipes=SANCT_MERGE_RECIPES.map((r)=>{
    const known=sanctMergeRecipeKnown(st,r);
    if(!known) return '<div class="card mt6" style="padding:9px;opacity:.72"><div class="between"><div><div class="b small">❓ Recette secrète</div><div class="mute tiny">Crée une couleur supérieure pour révéler ce rituel.</div></div><span class="pill">???</span></div></div>';
    const ok=sanctMergeRecipeReady(st,r), missing=sanctMergeRecipeMissing(st,r), active=focus&&focus.id===r.id;
    return '<div class="card mt6" style="padding:9px;border-color:'+(active?'#9B5CF6':ok?'#3FB95055':'var(--line)')+'"><div class="between gap8"><div class="flex1"><div class="row gap4"><span class="b small">'+esc(r.name)+'</span>'+(ok?'<span class="pill" style="color:var(--greenLit);border-color:#3FB950">PRÊT</span>':'')+'</div><div class="mute tiny mt3">'+esc(sanctMergeReqText(r.req))+' → '+esc(sanctMergeRecipeOutput(r))+'</div>'+(missing.length?'<div class="tiny mt3" style="color:#FFB07C">Manque : '+missing.map((x)=>x.n+'× '+SANCT_MERGE_NAME[x.r]).join(' · ')+'</div>':'')+'</div><div class="col gap4">'+btn('Préparer',{small:true,cls:active?'purple':'ghost',act:'sanctPrepare',arg:r.id,style:'width:auto;padding:5px 8px'})+btn('Fabriquer',{small:true,cls:ok?'green':'dark',act:'sanctRecipeCraft',arg:r.id,dis:!ok,primary:ok,style:'width:auto;padding:5px 8px'})+'</div></div></div>';
  }).join('');

  const counts=SANCT_MERGE_ORDER.map((r)=>{
    const n=sanctMergeCount(st,r); if(!n) return '';
    return '<span class="pill" style="color:'+SANCT_MERGE_COLOR[r]+';border-color:'+SANCT_MERGE_COLOR[r]+'66">'+n+'× '+SANCT_MERGE_NAME[r]+'</span>';
  }).join('');

  return topbar("Sanctuaire",'<span class="pill" style="color:var(--goldLit);border-color:var(--goldDim)">🪙 '+fmt(S.gold)+'</span><span class="pill">🛡️ '+fmt(st.stabilitySeals||0)+'</span>')+
    '<div class="pad mt6">'+
    '<div class="card recommendedActionCard"><div class="recommendedKicker">'+ic("bolt",11)+' ACTION RECOMMANDÉE</div><div class="between gap8 mt4"><div class="flex1"><div class="bb recommendedTitle">'+esc(rec.title)+'</div><div class="mute tiny mt3">'+esc(rec.sub)+'</div></div>'+btn('OUVRIR',{small:true,cls:rec.cls,act:rec.act,arg:rec.arg,primary:true,style:'width:auto;min-width:90px'})+'</div></div>'+
    '<div class="card frame mt8"><div class="between"><div><div class="tiny b" style="color:#8FEFF4">APPROVISIONNEMENT</div><div class="bb gt mt3">Niveau '+lvl+' / '+SANCT_SUPPLIER_MAX+'</div></div>'+sanctMergeOrb(tier,'')+'</div>'+
    '<div class="mute tiny mt6">Toute couleur débloquée reste disponible. Les niveaux intermédiaires réduisent progressivement leur prix.</div>'+
    '<div class="sanctSupplierShop mt8">'+unlockedColors.map((r)=>{ const p=sanctSupplierPrice(lvl,r), best=r===tier; return '<div class="sanctSupplierItem" style="border-color:'+SANCT_MERGE_COLOR[r]+'66">'+sanctMergeOrb(r,'')+'<div class="flex1"><div class="b tiny" style="color:'+SANCT_MERGE_COLOR[r]+'">'+SANCT_MERGE_NAME[r]+'</div><div class="mute" style="font-size:8px">'+fmt(p)+' Or'+(best&&!maxed?' · jauge':'')+'</div></div>'+btn('Acheter',{small:true,cls:best?'blue':'ghost',act:'sanctMergeBuy',arg:r,dis:boardFull||S.gold<p,primary:best&&!pair&&!readyRecipes.length,style:'width:auto;padding:5px 8px;font-size:9.5px'})+'</div>'; }).join('')+'</div>'+
      (maxed?'<div class="mt8"><span class="pill" style="color:var(--goldLit);border-color:var(--goldDim)">NIVEAU MAX · Commun à Épique disponibles</span></div>':'<div class="between tiny b mt8"><span class="mute">JAUGE · '+st.supplierProgress+' / '+need+' · achats '+SANCT_MERGE_NAME[tier]+'</span><span style="color:var(--goldLit)">Niv.'+(lvl+1)+'</span></div>'+bar(st.supplierProgress/need*100,'#E8B44A',6))+
    '</div>'+
    '<div class="sect">Plateau de Merge <span class="mute tiny">· '+st.mergeBoard.filter(Boolean).length+'/'+sanctBoardCapacity(st)+'</span></div>'+
    '<div class="notice tiny"><b>Fusion par glisser-déposer :</b> fais glisser une pièce sur une pièce identique pour les fusionner. Glisse-la sur une case vide pour la déplacer. Une pièce différente refuse la fusion.</div>'+
    '<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin-top:8px">'+board+'</div>'+locks+
    '<div class="card mt8" style="padding:12px;background:linear-gradient(120deg,#171c39,#28204a);border:1px solid #9976ff66">'+
      '<div class="row gap8" style="align-items:center"><span class="sr-merge-pet" aria-hidden="true" style="font-size:35px;display:inline-block;animation:srPetFloat 2.5s ease-in-out infinite">🐲</span><div style="flex:1"><b>Petit fusionneur</b><div class="tiny mute">Je fusionne tout seul, même quand tu explores !</div></div></div>'+
      (st.mergePetUntil>Date.now()?'<div class="mt8 tiny">💜 Au travail · '+Math.ceil((st.mergePetUntil-Date.now())/60000)+' min restantes · 1 fusion / 2 s</div>':
       '<div class="row gap6 mt8" style="flex-wrap:wrap">'+btn('10 min · 100k Or',{small:true,act:'sanctPetHire',arg:'10-gold'})+btn('💎 10',{small:true,act:'sanctPetHire',arg:'10-gems'})+'</div><div class="row gap6 mt6" style="flex-wrap:wrap">'+btn('20 min · 150k Or',{small:true,act:'sanctPetHire',arg:'20-gold'})+btn('💎 15',{small:true,act:'sanctPetHire',arg:'20-gems'})+'</div>')+
      '</div>'+
    '<div class="row gap6 mt8">'+btn('Fusionner tout · Or',{small:true,cls:'purple',act:'sanctMergeAuto',dis:!pair})+btn('Ranger le plateau',{small:true,cls:'ghost',act:'sanctMergePack'})+(st.mergeSelected>=0?btn('Annuler sélection',{small:true,cls:'dark',act:'sanctMergeCancel'}):'')+'</div>'+
    (counts?'<div class="row gap4 mt8" style="flex-wrap:wrap">'+counts+'</div>':'')+
    '<div class="sect">Livre de Fusion <span class="mute tiny">· '+st.mergeCrafts+' fabrications</span></div>'+recipes+
    '<div class="notice mt8 tiny">Les anciennes ressources de Raid ne sont plus consommées par le Sanctuaire. L’Or achète uniquement la couleur affichée ; les raretés supérieures se construisent sur le plateau. Le niveau d’approvisionnement conserve un prix fixe pendant toute sa jauge.</div></div>';
}

/* ---------------- ARBRE ---------------- */
function scrArbre() {
  const compact=window.__srPracticeRequested317===true;
  const now = Date.now();
  const active = S.tree.active;
  const remain = active ? (S.tree.activeEnd - now) / 1000 : 0;
  const activeNode = active ? TREE_BY_ID[active] : null;
  const activeLv = S.tree.activeLevel || 1;
  const activeTotal = activeNode ? treeTime(S, activeNode, activeLv) : 1;
  const accelBtns = runeFinishButtonGO130("tree");

  const owned = TREE_NODES.reduce((t, n) => t + treeLv(S, n.id), 0);
  const accelPct = treeSum(S, "accel");
  const freeKeys = raidKeyFree(S);
  const alloc = RAID_IDS.filter((r) => (S.raidKeyAlloc[r] || 0) > 0)
    .map((r) => RAIDS[r].reward + " +" + S.raidKeyAlloc[r]).join(" · ");

  /* One line per family that is actually invested, named exactly as the family
     is named, so this panel and the nodes cannot say different things. */
  const bonusRows = [
    ["forgeTime", "Forge · vitesse du minuteur", "+"],
    ["forgeCost", "Forge · coût", ""],
    ["forgeFree", "Chance de forge gratuite", "+"],
    ["research", "Recherche technologique · vitesse", "+"],
    ["techCost", "Nœud technologique · coût", ""],
    ["goldAll", "Or global", "+"],
    ["afkGold", "Autonomie · Or", "+"],
    ["afkMinerai", "Autonomie · Minéraux", "+"],
    ["afkEssence", "Autonomie · Essence", "+"],
    ["afkEclat", "Autonomie · Étincelles", "+"],
    ["afkTime", "Temps Récompense Autonomie", "+"],
    ["skillDmg", "Compétence · dégâts", "+"],
    ["passDmg", "Compétence passive · base dégâts", "+"],
    ["passHp", "Compétence passive · base santé", "+"],
    ["skillCost", "Compétence · coût d'invocation", ""],
    ["petDmg", "Animal · dégâts", "+"],
    ["petHp", "Animal · santé", "+"],
    ["eq_arme", "Arme · dégâts", "+"],
    ["eq_casque", "Casque · santé", "+"],
    ["eq_gants", "Gants · dégâts", "+"],
    ["eq_collier", "Collier · dégâts", "+"],
    ["eq_armure", "Armure · santé", "+"],
    ["eq_anneau", "Anneau · dégâts", "+"],
    ["eq_bottes", "Chaussures · santé", "+"],
    ["eq_ceinture", "Ceinture · santé", "+"],
    ["hatch_COMMUN", "Œuf Commun · éclosion", "+"],
    ["hatch_PEU_COMMUN", "Œuf Peu commun · éclosion", "+"],
    ["hatch_RARE", "Œuf Rare · éclosion", "+"],
    ["hatch_EPIQUE", "Œuf Épique · éclosion", "+"],
    ["hatch_MYTHIQUE", "Œuf Mythique · éclosion", "+"],
    ["hatch_LEGENDAIRE", "Œuf Légendaire · éclosion", "+"],
    ["eggFree", "Chance d'œuf supplémentaire", "+"],
    ["skillFree", "Chance de compétence supplémentaire", "+"],
    ["peRaid", "PE du Raid Évolution", "+"]
  ].filter(r=>retainedAutonomyNode336({effect:r[0]})).map((r) => {
    const v = treeSum(S, r[0]);
    if (v === 0) return "";
    const shown = Math.round(Math.abs(v) * 10) / 10;
    return '<div class="kv"><span class="dim">' + r[1] +
      '</span><b style="color:var(--goldLit)">' + (r[2] || (v < 0 ? "-" : "+")) +
      shown + "%</b></div>";
  }).join("");

  const intro = "Les <b>PE</b> gagnés au <b>Raid Évolution</b> sont la <b>seule</b> ressource de l’Arbre : " +
    "ils ouvrent un nœud, puis paient chacun de ses niveaux suivants. Ouvrir coûte moins cher que monter. " +
    "Un nœud compte comme activé dès <b>1/X</b> : tu peux ouvrir la suite immédiatement et revenir le maxer plus tard.";

  return topbar("Arbre Personnel",
      '<span class="pill" data-act="resInfo" data-arg="pe" style="cursor:pointer;color:#8FEFF4;border-color:var(--cyan)">' + ic("chart", 11) + fmt(S.pe || 0) + " PE</span>") +
    '<div class="pad mt6">' +
      (activeNode ? '<div class="card lit frame srDResearchStatus">' +
        (compact?'<b class="srDStatusLabel">'+(remain<=0?'À récupérer':'En cours')+'</b>':'')+
        '<div class="between"><div><div class="bb small" style="color:var(--goldLit)">' + esc(activeNode.label) +
          " · niv." + activeLv + "/" + activeNode.max + "</div>" +
        '<div class="mute tiny b">' + (compact?'':esc(activeNode.sect) + " — une seule recherche à la fois") + "</div></div>" +
        '<b class="row gap4" style="color:var(--goldLit)">' + (compact&&remain<=0?'':ic("clock", 12) + fmtTime(remain)) + "</b></div>" +
        (compact&&remain<=0?'':'<div class="mt8">' + meter(100 - (remain / (activeTotal || 1)) * 100, C.gold, compact?'':fmtTime(remain)) + "</div>") +
        (remain <= 0 ? '<div class="mt10">' + btn(ic("check", 13) + "Récupérer", { cls: "green", small: true, act: "collectResearch" }) + "</div>"
          : '<div class="row gap4 mt8" style="flex-wrap:wrap">' + (accelBtns || '<span class="mute tiny">Aucune rune</span>') + "</div>") +
        "</div>"
        : (compact?'':'<div class="notice">' + intro + "</div>")) +
      (compact?'<div id="treeWrap">'+treeGraph(active,remain)+'</div><details class="srDMore328"><summary>Plus sur l’arbre</summary><div class="notice">'+intro+'</div>':'')+

      (freeKeys > 0 ? '<div class="card lit mt10"><div class="between"><div>' +
        '<div class="bb small" style="color:var(--goldLit)">' + freeKeys + " clé quotidienne à attribuer</div>" +
        '<div class="mute tiny b">Choisis le raid qui gagne la clé</div></div>' + ic("key", 22) + "</div>" +
        '<div class="row gap6 mt8" style="flex-wrap:wrap">' + RAID_IDS.map((r) =>
          btn(ic(RAIDS[r].icon, 12) + RAIDS[r].reward, { small: true, cls: "ghost", act: "raidKeyAdd", arg: r,
            style: "width:auto;padding:6px 9px" })).join("") + "</div></div>" : "") +

      '<div class="sect" style="margin:16px 0 9px">Arbre (' + owned + "/" + TREE_TOTAL_LEVELS + " niveaux)</div>" +
      (compact?'':'<div class="card" style="padding:8px 4px;overflow:hidden"><div id="treeWrap">' + treeGraph(active, remain) + "</div></div>") +

      // node types, colour-matched to the rings and the connecting paths
      '<div class="card mt8" style="padding:9px 11px">' +
        '<div class="mute tiny b" style="letter-spacing:.6px;margin-bottom:6px">TYPES DE NŒUDS</div>' +
        '<div class="col gap4">' + TREE_TYPE_ORDER.map((k) => {
          const t = TREE_TYPES[k];
          return '<div class="row gap8">' +
            '<i style="width:13px;height:13px;border-radius:50%;flex:0 0 auto;background:' + shade(t.c, -34) +
              ";border:2px solid " + t.c + ";box-shadow:0 0 7px " + t.c + '80"></i>' +
            '<span class="b tiny" style="color:' + t.c + ';min-width:74px">' + t.label + "</span>" +
            '<span class="mute tiny flex1">' + t.desc + "</span></div>";
        }).join("") + "</div>" +
        '<div class="divider"></div>' +
        '<div class="mute tiny b" style="letter-spacing:.6px;margin-bottom:6px">ÉTAT</div>' +
        '<div class="row gap6" style="flex-wrap:wrap">' +
        ['<span class="pill" style="border-color:#3FB950;color:var(--greenLit)">Maxé</span>',
         '<span class="pill" style="border-color:#7FD4FF;color:#BFE6FF">Activé</span>',
         '<span class="pill" style="border-color:var(--gold);color:var(--goldLit)">En cours</span>',
         '<span class="pill" style="border-color:var(--purpleLit);color:var(--purpleLit)">Disponible</span>',
         '<span class="pill" style="opacity:.55">Verrouillé</span>'].join("") + "</div></div>" +

      /* the sheet's bottom bar: what the tree is made of, and where you are */
      '<div class="card mt8" style="padding:9px 11px">' +
        '<div class="mute tiny b" style="letter-spacing:.6px;margin-bottom:6px">RÉCAPITULATIF</div>' +
        [["36 familles × 4 profondeurs", TREE_NODES.filter((n) => !n.special).length + " / 144 nœuds"],
         ["Clés Raid", TREE_NODES.filter((n) => n.effect === "raidKey").length + " × +1"],
         ["Slots d'Éclosion", TREE_NODES.filter((n) => n.effect === "eggSlot").length + " × +1"],
         ["Multiplicateurs Forge", "+1 → +3 → +5 → +10"],
         ["Total", TREE_NODES.length + " nœuds"]].map((r) =>
          '<div class="kv"><span class="dim">' + r[0] + '</span><b style="color:var(--goldLit)">' +
          r[1] + "</b></div>").join("") +
        '<div class="divider"></div>' +
        '<div class="row gap6" style="flex-wrap:wrap">' + PALIER_BAND.map((b, i) => {
          const pal = TREE_NODES.filter((n) => n.tier === i + 1 && !n.special);
          const got = pal.filter((n) => treeLv(S, n.id) >= 1).length;
          return '<span class="pill" style="color:' + b.c + ";border-color:" + b.c + '99">' +
            b.label.replace("PROFONDEUR ", "") + " · " + got + "/" + pal.length + "</span>";
        }).join("") + "</div></div>" +

      '<div class="sect" style="margin:16px 0 9px">Bonus actifs</div>' +
      '<div class="card">' + bonusRows +
        '<div class="kv"><span class="dim">Multiplicateur de Forge</span><b style="color:var(--goldLit)">×' + forgeBatch(S) + "</b></div>" +
        '<div class="kv"><span class="dim">Plafond Autonomie</span><b style="color:var(--goldLit)">' + harvestHoursLabelGO147(afkCapHours(S)) + " h actuelles · 16 h max</b></div>" +
        '<div class="kv"><span class="dim">Slots éclosion</span><b style="color:var(--goldLit)">' + S.eggSlots + "/" + RULES.EGG_SLOT_MAX + "</b></div>" +
        (raidKeyGrants(S) > 0
          ? '<div class="kv"><span class="dim">Clés quotidiennes</span><b style="color:var(--goldLit)">' +
            (alloc || "non attribuées") + "</b></div>" : "") +
      "</div>" +

      '<div class="sect" style="margin:16px 0 9px">Points d’Évolution</div>' +
      '<div class="card"><div class="between"><div>' +
        '<div class="bb small" style="color:#8FEFF4">' + fmt(S.pe || 0) + " PE disponibles</div>" +
        '<div class="mute tiny b">Gagnés au Raid Évolution · ouvrent les nœuds et paient leurs niveaux</div></div>' + ic("chart", 22) + "</div>" +
        '<div class="mt8">' + meter(Math.min(100, ((S.pe || 0) / Math.max(1, treeTotalPE())) * 100), C.cyan,
          fmt(S.pe || 0) + " / " + fmt(treeTotalPE()) + " PE pour tout maxer") + "</div>" +
        '<div class="mt8">' + btn(ic("chart", 13) + "Aller au Raid Évolution", { cls: "ghost", small: true, act: "go", arg: "raid" }) + "</div>" +
      "</div>" +
      '<div class="sect" style="margin:16px 0 9px">Runes</div><div class="card">'+runeStockHTMLGO130()+"</div>"+
    (compact?'</details>':'')+'<div style="height:2px"></div></div>';
}

/* V541 · petit fusionneur, animation douce */

/* V557: sanctuary protection controls. */
document.getElementById('app').addEventListener('click',function(e){
 const b=e.target.closest('[data-merge-lock-slot],[data-merge-lock-rarity]');if(!b)return;
 e.preventDefault();e.stopPropagation();const st=sanctMergeState();
 if(b.hasAttribute('data-merge-lock-slot')){const i=Number(b.dataset.mergeLockSlot);if(!st.mergeBoard[i])return;st.mergeLockedSlots=st.mergeLockedSlots||{};st.mergeLockedSlots[i]=!st.mergeLockedSlots[i];}
 else {const r=b.dataset.mergeLockRarity;st.mergeLockedRarities=st.mergeLockedRarities||{};st.mergeLockedRarities[r]=!st.mergeLockedRarities[r];}
 dirty=true;if(typeof saveNow==='function')saveNow();render();
},true);
